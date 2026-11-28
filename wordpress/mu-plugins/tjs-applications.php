<?php
/**
 * Plugin Name: TJS Applications
 * Description: Stores the website's home-page Application Form submissions (WordPress admin → Applications) and emails each one to the addresses set under Applications → Settings. The website posts to POST /wp-json/tjs/v1/applications (via its own /api/apply route).
 * Version: 1.0.0
 *
 * Requires "Secure Custom Fields" and reuses the field builders from tjs-departments.php
 * (mu-plugins load alphabetically, so that file is already loaded here).
 */

if (!defined('ABSPATH')) {
    exit;
}

const TJS_APPLICATIONS_ID = 'applications'; // SCF "post id" of the settings
const TJS_APPLICATION_FIELDS = [
    'name' => 'Name',
    'email' => 'Email',
    'mobile' => 'Mobile',
    'state' => 'State',
    'city' => 'City / District',
    'degree' => 'Degree',
    'program' => 'Program',
    'message' => 'Message',
    'consent' => 'Consent to contact',
    'page' => 'Sent from',
];

/* -------------------------------------------------------------------------
 * 1. "Applications" in the admin menu: a private list, filled only by the website
 * ---------------------------------------------------------------------- */

add_action('init', function () {
    register_post_type('tjs_application', [
        'labels' => [
            'name' => 'Applications',
            'singular_name' => 'Application',
            'menu_name' => 'Applications',
            'all_items' => 'All Applications',
            'edit_item' => 'Application',
            'view_item' => 'View Application',
            'search_items' => 'Search Applications',
            'not_found' => 'No applications yet.',
            'not_found_in_trash' => 'No applications in the bin.',
        ],
        'public' => false,
        'show_ui' => true,
        'show_in_menu' => true,
        'show_in_rest' => false,
        'menu_position' => 3,
        'menu_icon' => 'dashicons-id-alt',
        'supports' => ['title'],
        'map_meta_cap' => true,
        'capabilities' => ['create_posts' => 'do_not_allow'], // no "Add New": entries come from the website
    ]);
});

// Settings page: where to send the emails.
add_action('acf/init', function () {
    if (!function_exists('acf_add_options_sub_page')) {
        return;
    }
    acf_add_options_sub_page([
        'page_title' => 'Application Form Settings',
        'menu_title' => 'Settings',
        'menu_slug' => 'tjs-applications-settings',
        'parent_slug' => 'edit.php?post_type=tjs_application',
        'capability' => 'manage_options',
        'post_id' => TJS_APPLICATIONS_ID,
        'update_button' => 'Save Settings',
        'updated_message' => 'Settings saved.',
    ]);
});

add_action('acf/include_fields', function () {
    if (!function_exists('acf_add_local_field_group') || !function_exists('tjs_assign_keys')) {
        return;
    }
    acf_add_local_field_group([
        'key' => 'group_tjs_applications',
        'title' => 'Application Form Settings',
        'fields' => tjs_assign_keys([
            tjs_text('notify_emails', 'Send each application to', [
                'instructions' => 'One or more email addresses, separated by commas. Every application is also kept under Applications.',
                'placeholder' => 'admission@tjsec.ac.in',
            ]),
        ], 'tjsapp'),
        'location' => [[['param' => 'options_page', 'operator' => '==', 'value' => 'tjs-applications-settings']]],
        'style' => 'seamless',
        'label_placement' => 'top',
        'instruction_placement' => 'label',
    ]);
});

function tjs_application_notify_emails() {
    $raw = function_exists('get_field') ? (string) get_field('notify_emails', TJS_APPLICATIONS_ID) : '';
    $emails = array_filter(array_map('trim', explode(',', $raw)), 'is_email');
    return $emails ?: [get_option('admin_email')];
}

/* -------------------------------------------------------------------------
 * 2. Admin list columns and the read-only detail box
 * ---------------------------------------------------------------------- */

add_filter('manage_tjs_application_posts_columns', function ($cols) {
    return [
        'cb' => $cols['cb'],
        'title' => 'Name',
        'tjs_mobile' => 'Mobile',
        'tjs_email' => 'Email',
        'tjs_place' => 'State / City',
        'tjs_program' => 'Program',
        'date' => 'Received',
    ];
});

add_action('manage_tjs_application_posts_custom_column', function ($col, $post_id) {
    $m = fn($k) => esc_html((string) get_post_meta($post_id, 'tjs_' . $k, true));
    switch ($col) {
        case 'tjs_mobile':
            echo $m('mobile');
            break;
        case 'tjs_email':
            echo $m('email');
            break;
        case 'tjs_place':
            echo $m('state') . ($m('city') ? ' / ' . $m('city') : '');
            break;
        case 'tjs_program':
            echo $m('program') . ($m('degree') ? '<br><small>' . $m('degree') . '</small>' : '');
            break;
    }
}, 10, 2);

add_action('add_meta_boxes_tjs_application', function () {
    add_meta_box('tjs_application_details', 'Application details', function ($post) {
        echo '<table class="widefat striped" style="max-width:760px"><tbody>';
        foreach (TJS_APPLICATION_FIELDS as $key => $label) {
            $value = (string) get_post_meta($post->ID, 'tjs_' . $key, true);
            echo '<tr><th style="width:180px">' . esc_html($label) . '</th><td>' . nl2br(esc_html($value)) . '</td></tr>';
        }
        $mail = get_post_meta($post->ID, 'tjs_mail_sent', true);
        echo '<tr><th>Email notification</th><td>' . ($mail === '1' ? 'Sent' : 'Not sent (check the mail settings)') . '</td></tr>';
        echo '</tbody></table>';
    }, 'tjs_application', 'normal', 'high');
});

/**
 * The notification email: T.J.S branding, the applicant at a glance, quick Call / WhatsApp /
 * Reply buttons, every field, and a link to the copy in the admin. Inline styles and
 * tables only, so it looks the same in Gmail, Outlook and phone mail apps.
 */
function tjs_application_email_html(array $a, $post_id) {
    $navy = '#2c3370';
    $orange = '#ec6a40';
    $e = fn($v) => esc_html((string) $v);
    $digits = preg_replace('/\D/', '', $a['mobile']);
    $local = substr($digits, -10);
    $received = function_exists('wp_date') ? wp_date('d M Y, h:i A') : date_i18n('d M Y, h:i A');
    $admin = admin_url('post.php?post=' . (int) $post_id . '&action=edit');
    $button = function ($href, $label, $bg) {
        return '<a href="' . esc_url($href) . '" style="display:inline-block;margin:0 6px 8px 0;padding:10px 18px;border-radius:6px;background:' . $bg . ';color:#ffffff;font-size:14px;font-weight:bold;text-decoration:none">' . esc_html($label) . '</a>';
    };

    $rows = '';
    $fields = [
        'Name' => $a['name'],
        'Mobile' => $local ? '+91 ' . substr($local, 0, 5) . ' ' . substr($local, 5) : $a['mobile'],
        'Email' => $a['email'],
        'State' => $a['state'],
        'City / District' => $a['city'],
        'Degree' => $a['degree'],
        'Program' => $a['program'],
        'Consent to contact' => $a['consent'],
        'Received' => $received,
    ];
    $i = 0;
    foreach ($fields as $label => $value) {
        if ((string) $value === '') {
            continue;
        }
        $bg = $i++ % 2 ? '#ffffff' : '#f6f4ee';
        $rows .= '<tr><td style="padding:11px 16px;background:' . $bg . ';color:#6b7080;font-size:13px;width:150px;vertical-align:top">' . $e($label) . '</td>'
            . '<td style="padding:11px 16px;background:' . $bg . ';color:#1b1d2a;font-size:14px;font-weight:bold">' . $e($value) . '</td></tr>';
    }
    $message = $a['message'] !== ''
        ? '<tr><td style="padding:22px 28px 0"><div style="font-size:13px;color:#6b7080;margin-bottom:6px">Message from the applicant</div>'
          . '<div style="border-left:4px solid ' . $orange . ';background:#fff7f3;padding:12px 16px;font-size:14px;line-height:1.6;color:#1b1d2a">' . nl2br($e($a['message'])) . '</div></td></tr>'
        : '';
    $actions = ($local ? $button('tel:+91' . $local, 'Call', $navy) . $button('https://wa.me/91' . $local, 'WhatsApp', '#25a244') : '')
        . $button('mailto:' . $a['email'], 'Reply by email', $orange);

    return '<!doctype html><html><body style="margin:0;padding:0;background:#eef0f5">'
        . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef0f5;padding:24px 12px;font-family:Arial,Helvetica,sans-serif"><tr><td align="center">'
        . '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 18px rgba(44,51,112,0.12)">'
        // header: logo on white, orange rule, navy title band
        . '<tr><td style="padding:22px 28px;background:#ffffff" align="left"><img src="https://www.tjsec.ac.in/assets/images/logo/logo.png" width="220" alt="T.J.S Engineering College" style="display:block;width:220px;height:auto;border:0"></td></tr>'
        . '<tr><td style="height:4px;background:' . $orange . ';font-size:0;line-height:0">&nbsp;</td></tr>'
        . '<tr><td style="padding:22px 28px;background:' . $navy . ';color:#ffffff">'
        . '<div style="font-size:12px;letter-spacing:1.5px;text-transform:uppercase;color:#f6b49e;font-weight:bold">Website Application Form</div>'
        . '<div style="font-size:22px;font-weight:bold;margin-top:6px">New Admission Enquiry</div>'
        . '<div style="font-size:14px;margin-top:8px;color:#d9dcf0">' . $e($a['name']) . ' applied for <strong style="color:#ffffff">' . $e($a['program']) . '</strong></div>'
        . '</td></tr>'
        // quick actions
        . '<tr><td style="padding:22px 28px 6px"><div style="font-size:13px;color:#6b7080;margin-bottom:10px">Contact the applicant</div>' . $actions . '</td></tr>'
        // details
        . '<tr><td style="padding:10px 28px 0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e4e4e4;border-radius:8px;overflow:hidden;border-collapse:separate">' . $rows . '</table></td></tr>'
        . $message
        // admin link
        . '<tr><td style="padding:24px 28px 26px" align="left"><a href="' . esc_url($admin) . '" style="display:inline-block;padding:11px 20px;border-radius:6px;border:2px solid ' . $navy . ';color:' . $navy . ';font-size:14px;font-weight:bold;text-decoration:none">View in admin → Applications</a></td></tr>'
        // footer
        . '<tr><td style="padding:16px 28px;background:#f6f4ee;color:#6b7080;font-size:12px;line-height:1.6">'
        . 'T.J.S Engineering College (Autonomous) · T.J.S Nagar, Peruvoyal, Kavarapettai, Gummidipoondi Taluk, Thiruvallur Dist – 601206<br>'
        . 'Sent automatically from the Application Form on ' . ($a['page'] ? '<a href="' . esc_url($a['page']) . '" style="color:#6b7080">' . $e(wp_parse_url($a['page'], PHP_URL_HOST) ?: $a['page']) . '</a>' : 'the website') . '. Reply to this email to answer the applicant directly.'
        . '</td></tr>'
        . '</table></td></tr></table></body></html>';
}

/* -------------------------------------------------------------------------
 * 3. REST: POST /wp-json/tjs/v1/applications (the website's form)
 *    GET/POST /wp-json/tjs/v1/applications/settings (admins only)
 * ---------------------------------------------------------------------- */

function tjs_application_clean($body) {
    $text = fn($k, $max) => mb_substr(trim(sanitize_text_field((string) ($body[$k] ?? ''))), 0, $max);
    return [
        'name' => $text('name', 100),
        'email' => sanitize_email((string) ($body['email'] ?? '')),
        'mobile' => preg_replace('/[^0-9+ ]/', '', $text('mobile', 20)),
        'state' => $text('state', 60),
        'city' => $text('city', 80),
        'degree' => $text('degree', 60),
        'program' => $text('program', 120),
        'message' => mb_substr(trim(sanitize_textarea_field((string) ($body['message'] ?? ''))), 0, 2000),
        'consent' => !empty($body['consent']) ? 'Yes' : 'No',
        'page' => esc_url_raw((string) ($body['page'] ?? '')),
    ];
}

add_action('rest_api_init', function () {
    register_rest_route('tjs/v1', '/applications', [
        'methods' => 'POST',
        'permission_callback' => '__return_true',
        'callback' => function (WP_REST_Request $request) {
            $body = (array) $request->get_json_params();
            if (!empty($body['website'])) { // honeypot field: only bots fill it
                return ['ok' => true];
            }
            $a = tjs_application_clean($body);
            $digits = preg_replace('/\D/', '', $a['mobile']);
            if (mb_strlen($a['name']) < 2 || !is_email($a['email']) || strlen($digits) < 10 || !$a['state'] || !$a['city'] || !$a['degree'] || !$a['program'] || $a['consent'] !== 'Yes') {
                return new WP_Error('tjs_invalid', 'Please fill in all the required fields.', ['status' => 400]);
            }
            // Limits: the same person once per 10 minutes, and at most 100 applications an hour.
            $person = 'tjs_app_' . md5(strtolower($a['email']) . '|' . substr($digits, -10));
            if (get_transient($person)) {
                return new WP_Error('tjs_duplicate', 'We have already received your application. Our team will contact you soon.', ['status' => 429]);
            }
            $hour = 'tjs_app_hour_' . gmdate('YmdH');
            $count = (int) get_transient($hour);
            if ($count >= 100) {
                return new WP_Error('tjs_busy', 'Too many applications right now. Please try again in a while or call us.', ['status' => 429]);
            }

            $post_id = wp_insert_post([
                'post_type' => 'tjs_application',
                'post_status' => 'private',
                'post_title' => $a['name'] . ' – ' . $a['program'],
            ], true);
            if (is_wp_error($post_id)) {
                return new WP_Error('tjs_save', 'Sorry, your application could not be saved. Please try again.', ['status' => 500]);
            }
            foreach ($a as $k => $v) {
                update_post_meta($post_id, 'tjs_' . $k, $v);
            }
            set_transient($person, 1, 10 * MINUTE_IN_SECONDS);
            set_transient($hour, $count + 1, HOUR_IN_SECONDS);

            $from = 'wordpress@' . wp_parse_url(home_url(), PHP_URL_HOST);
            $headers = [
                'Content-Type: text/html; charset=UTF-8',
                'From: T.J.S Engineering College <' . $from . '>',
                'Reply-To: ' . str_replace(['<', '>', '"'], '', $a['name']) . ' <' . $a['email'] . '>',
            ];
            $sent = wp_mail(tjs_application_notify_emails(), 'New Application: ' . $a['name'] . ' – ' . $a['program'], tjs_application_email_html($a, $post_id), $headers);
            update_post_meta($post_id, 'tjs_mail_sent', $sent ? '1' : '0');

            return ['ok' => true, 'mail' => (bool) $sent];
        },
    ]);

    register_rest_route('tjs/v1', '/applications/settings', [
        [
            'methods' => 'GET',
            'permission_callback' => function () {
                return current_user_can('manage_options');
            },
            'callback' => function () {
                $last = get_posts(['post_type' => 'tjs_application', 'post_status' => 'private', 'numberposts' => 1]);
                return [
                    'notify_emails' => tjs_application_notify_emails(),
                    'count' => (int) (wp_count_posts('tjs_application')->private ?? 0),
                    'last' => $last ? ['title' => $last[0]->post_title, 'date' => $last[0]->post_date, 'mail_sent' => get_post_meta($last[0]->ID, 'tjs_mail_sent', true) === '1'] : null,
                ];
            },
        ],
        [
            'methods' => 'POST',
            'permission_callback' => function () {
                return current_user_can('manage_options');
            },
            'callback' => function (WP_REST_Request $request) {
                $body = (array) $request->get_json_params();
                if (array_key_exists('notify_emails', $body)) {
                    update_field('field_tjsapp_notify_emails', sanitize_text_field((string) $body['notify_emails']), TJS_APPLICATIONS_ID);
                }
                return ['saved' => true, 'notify_emails' => tjs_application_notify_emails()];
            },
        ],
    ]);
});
