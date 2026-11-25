<?php
/**
 * Plugin Name: TJS Home Page
 * Description: Editing screen for parts of the website's home page (tjs-nextjs /). Notices: the "Notice" box beside the programmes. Read via GET /wp-json/tjs/v1/home.
 * Version: 1.0.0
 *
 * Requires "Secure Custom Fields" and reuses the field builders from tjs-departments.php
 * (mu-plugins load alphabetically, so that file is already loaded here).
 */

if (!defined('ABSPATH')) {
    exit;
}

const TJS_HOME_ID = 'home'; // SCF "post id" the options are stored under

add_action('acf/init', function () {
    if (!function_exists('acf_add_options_page')) {
        return;
    }
    acf_add_options_page([
        'page_title' => 'Home Page',
        'menu_title' => 'Home Page',
        'menu_slug' => 'tjs-home',
        'capability' => 'edit_posts',
        'icon_url' => 'dashicons-admin-home',
        'position' => 3,
        'post_id' => TJS_HOME_ID,
        'redirect' => false,
        'update_button' => 'Save Home Page',
        'updated_message' => 'Home page saved. Changes will appear on the website shortly.',
    ]);
});

function tjs_home_fields() {
    return [
        tjs_heading('Notices', 'The “Notice” box on the home page, beside the programmes. Notices show in this order — drag the ☰ handle to re-order, <strong>–</strong> to remove. Click <strong>Save Home Page</strong> when done.'),
        tjs_repeater('notices', 'Notices', '+ Add Notice', [
            tjs_text('title', 'Title', ['required' => 1, 'placeholder' => 'e.g. Admission Notice', 'wrapper' => ['width' => '50']]),
            tjs_text('subtitle', 'Line under the title (optional)', ['placeholder' => 'e.g. Academic Year 2027-2028', 'wrapper' => ['width' => '50']]),
            tjs_file('file', 'PDF (optional)', ['mime_types' => 'pdf', 'instructions' => 'Opens when the icon is clicked.', 'wrapper' => ['width' => '50']]),
            tjs_f('url', 'link', '…or link (optional)', ['placeholder' => 'https://www.tjsec.ac.in/…', 'instructions' => 'Used only when no PDF is uploaded.', 'wrapper' => ['width' => '50']]),
        ], ['collapsed' => 'title']),
    ];
}

add_action('acf/include_fields', function () {
    if (!function_exists('acf_add_local_field_group') || !function_exists('tjs_assign_keys')) {
        return;
    }
    acf_add_local_field_group([
        'key' => 'group_tjs_home',
        'title' => 'Home Page',
        'fields' => tjs_assign_keys(tjs_home_fields(), 'tjshome'),
        'location' => [[['param' => 'options_page', 'operator' => '==', 'value' => 'tjs-home']]],
        'style' => 'seamless',
        'label_placement' => 'top',
        'instruction_placement' => 'label',
    ]);
});

function tjs_home_field_names() {
    $names = [];
    foreach (tjs_home_fields() as $f) {
        if ($f['name'] !== '' && !in_array($f['type'], ['tab', 'message'], true)) {
            $names[] = $f['name'];
        }
    }
    return $names;
}

add_action('rest_api_init', function () {
    register_rest_route('tjs/v1', '/home', [
        [
            'methods' => 'GET',
            'permission_callback' => '__return_true',
            'callback' => function () {
                $out = [];
                foreach (tjs_home_field_names() as $name) {
                    $out[$name] = get_field($name, TJS_HOME_ID);
                }
                return $out;
            },
        ],
        [
            // Admins only, used for the initial content import.
            'methods' => 'POST',
            'permission_callback' => function () {
                return current_user_can('manage_options');
            },
            'callback' => function (WP_REST_Request $request) {
                $body = (array) $request->get_json_params();
                foreach (tjs_home_field_names() as $name) {
                    if (array_key_exists($name, $body)) {
                        update_field('field_tjshome_' . $name, $body[$name], TJS_HOME_ID);
                    }
                }
                return ['saved' => true];
            },
        ],
    ]);
});

add_action('admin_head', function () {
    $screen = get_current_screen();
    if (!$screen || strpos($screen->id, 'tjs-home') === false) {
        return;
    }
    ?>
    <style>
        .tjs-section-heading { border-top: 0 !important; }
        .tjs-section-heading > .acf-label label { font-size: 17px; color: #1d2a6b; padding-top: 14px; }
        .tjs-section-heading .acf-input { color: #646970; line-height: 1.7; }
        .acf-repeater .acf-actions .acf-button { font-size: 13px; padding: 4px 14px; }
    </style>
    <?php
});
