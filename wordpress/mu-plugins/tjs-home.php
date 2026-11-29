<?php
/**
 * Plugin Name: TJS Home Page
 * Description: Editing screen for the website's home page (tjs-nextjs /): Notices, About, Inside T.J.S (count box + three tabs of photo cards), Campus Life, the photo strip and the Placements banner. Empty fields keep the template's own text and photos. Read via GET /wp-json/tjs/v1/home.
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

/** A button: its text and where it goes (a site path like /about, or a full https:// link). */
function tjs_home_button($prefix, $label) {
    return [
        tjs_text($prefix . '_text', $label . ' – text', tjs_half()),
        tjs_text($prefix . '_link', $label . ' – link', array_merge(tjs_half(), ['placeholder' => 'e.g. /about or https://…'])),
    ];
}

/** Cards of one "Inside T.J.S" tab: photo, title and an optional link. */
function tjs_home_cards($name, $label) {
    return tjs_repeater($name, $label, '+ Add Card', [
        tjs_image('image', 'Photo', ['wrapper' => ['width' => '25']]),
        tjs_text('title', 'Title', ['required' => 1, 'wrapper' => ['width' => '45']]),
        tjs_text('link', 'Link (optional)', ['placeholder' => 'e.g. /departments/cse', 'wrapper' => ['width' => '30']]),
    ], ['layout' => 'table']);
}

function tjs_home_fields() {
    $keep = 'Fields left empty keep the text and photos the website shows now.';
    return array_merge([
        tjs_tab('Notices'),
        tjs_heading('Notices','The “Notice” box on the home page, beside the programmes. Notices show in this order — drag the ☰ handle to re-order, <strong>–</strong> to remove. Click <strong>Save Home Page</strong> when done.'),
        tjs_repeater('notices', 'Notices', '+ Add Notice', [
            tjs_text('title', 'Title', ['required' => 1, 'placeholder' => 'e.g. Admission Notice', 'wrapper' => ['width' => '50']]),
            tjs_text('subtitle', 'Line under the title (optional)', ['placeholder' => 'e.g. Academic Year 2027-2028', 'wrapper' => ['width' => '50']]),
            tjs_file('file', 'PDF (optional)', ['mime_types' => 'pdf', 'instructions' => 'Opens when the icon is clicked.', 'wrapper' => ['width' => '50']]),
            tjs_f('url', 'link', '…or link (optional)', ['placeholder' => 'https://www.tjsec.ac.in/…', 'instructions' => 'Used only when no PDF is uploaded.', 'wrapper' => ['width' => '50']]),
        ], ['collapsed' => 'title']),

        tjs_tab('About'),
        tjs_heading('About', 'The “About T.J.S Engineering College” block below the programmes. ' . $keep),
        tjs_text('about_subtitle', 'Small heading', array_merge(tjs_half(), ['placeholder' => 'About T.J.S Engineering College'])),
        tjs_text('about_title', 'Title', array_merge(tjs_half(), ['placeholder' => 'Prosperity Through Technology'])),
        tjs_textarea('about_text', 'Text', ['rows' => 4]),
        tjs_image('about_image_1', 'Photo 1 (top)', tjs_half()),
        tjs_image('about_image_2', 'Photo 2 (bottom)', tjs_half()),
        tjs_repeater('about_points', 'Points (with ✓ ticks)', '+ Add Point', [
            tjs_text('text', 'Point', ['required' => 1]),
        ], ['layout' => 'table']),
        tjs_text('about_card_title', 'Highlight card – title', array_merge(tjs_half(), ['placeholder' => '90% Placement Record'])),
        tjs_textarea('about_card_text', 'Highlight card – text', array_merge(tjs_half(), ['rows' => 2])),
    ], tjs_home_button('about_button', 'Button'), [

        tjs_tab('Inside T.J.S'),
        tjs_heading('Inside T.J.S', 'The dark-blue block with the student count, the Notice box and the three tabs of photo cards. ' . $keep),
        tjs_text('inside_subtitle', 'Small heading', array_merge(tjs_half(), ['placeholder' => 'Explore Life at T.J.S'])),
        tjs_text('inside_title', 'Title', array_merge(tjs_half(), ['placeholder' => 'Inside T.J.S Engineering College'])),
        tjs_text('stat_number', 'Count', array_merge(tjs_half(), ['placeholder' => '5000+'])),
        tjs_text('stat_label', 'Count label', array_merge(tjs_half(), ['placeholder' => 'Students Enrolled'])),
    ], tjs_home_button('stat_button', 'Count box button'), [
        tjs_text('tab1_label', 'Tab 1 name', ['placeholder' => 'Departments']),
        tjs_home_cards('tab1_cards', 'Tab 1 cards'),
        tjs_text('tab2_label', 'Tab 2 name', ['placeholder' => 'Programs & Facilities']),
        tjs_home_cards('tab2_cards', 'Tab 2 cards'),
        tjs_text('tab3_label', 'Tab 3 name', ['placeholder' => 'Achievements']),
        tjs_home_cards('tab3_cards', 'Tab 3 cards'),

        tjs_tab('Video Testimonials'),
        tjs_heading('Student Video Testimonials', 'Sliding video cards below the numbers (4.5K Students Placed…). Visitors see the thumbnail photo; the video only loads and plays in a popup when they click it, so videos do not slow the page down.<br><strong>Video:</strong> MP4, up to 25 MB — best around 1–2 minutes at 720p (videos shared on WhatsApp are usually fine). <strong>Thumbnail:</strong> a photo of the student; without one, the first frame is shown. The section is hidden while there are no videos.'),
        tjs_text('video_subtitle', 'Small heading', array_merge(tjs_half(), ['placeholder' => 'Student Testimonials'])),
        tjs_text('video_title', 'Title', array_merge(tjs_half(), ['placeholder' => 'Hear It From Our Students'])),
        tjs_repeater('video_testimonials', 'Videos', '+ Add Video', [
            tjs_text('name', 'Student name', ['required' => 1, 'placeholder' => 'e.g. Priya S']),
            tjs_text('details', 'Details (optional)', ['placeholder' => 'e.g. B.E. CSE, 2024 batch']),
            tjs_file('video', 'Video (MP4)', ['required' => 1, 'mime_types' => 'mp4, webm', 'max_size' => 25, 'instructions' => 'MP4, up to 25 MB (about 1–2 minutes at 720p).']),
            tjs_image('poster', 'Thumbnail photo', ['instructions' => 'Recommended: shown on the card before the video plays.']),
        ], ['layout' => 'row', 'collapsed' => 'name']),

        tjs_tab('Campus Life'),
        tjs_heading('Campus Life', 'The “T.J.S Campus Life Where Learning Meets Living” block with the sliding photo cards. ' . $keep),
        tjs_text('campus_subtitle', 'Small heading', array_merge(tjs_half(), ['placeholder' => 'Experience Campus Life'])),
        tjs_text('campus_title', 'Title', array_merge(tjs_half(), ['placeholder' => 'T.J.S Campus Life Where Learning Meets Living'])),
        tjs_textarea('campus_text', 'Text', ['rows' => 3]),
        tjs_repeater('campus_cards', 'Photo cards (slider)', '+ Add Card', [
            tjs_image('image', 'Photo', ['wrapper' => ['width' => '35']]),
            tjs_text('title', 'Title', ['required' => 1, 'wrapper' => ['width' => '65']]),
        ], ['layout' => 'table']),

        tjs_tab('Photo Strip'),
        tjs_heading('Photo Strip', 'The row of photos with the “Discover Campus Life” button, above the Placements banner. Six photos fill the row on computers. ' . $keep),
        tjs_gallery('gallery_images', 'Photos'),
    ], tjs_home_button('gallery_button', 'Button'), [

        tjs_tab('Placements Banner'),
        tjs_heading('Placements Banner', 'The large photo banner near the bottom of the home page. ' . $keep),
        tjs_image('placement_image', 'Background photo', ['instructions' => 'A wide (landscape) photo.']),
        tjs_text('placement_subtitle', 'Small heading', array_merge(tjs_half(), ['placeholder' => 'Placements'])),
        tjs_text('placement_title', 'Title', array_merge(tjs_half(), ['placeholder' => '90% Placement Record Across Our Programs'])),
        tjs_textarea('placement_text', 'Text', ['rows' => 2]),
    ], tjs_home_button('placement_button', 'Button'));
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
        .acf-fields.-sidebar { padding-left: 220px !important; }
        .acf-fields.-sidebar::before { width: 200px; }
        .acf-tab-wrap.-left .acf-tab-group { width: 200px; }
        .acf-tab-wrap.-left .acf-tab-group li a { font-size: 14px; padding: 12px 14px; }
        .acf-tab-wrap.-left .acf-tab-group li.active a { color: #1d2a6b; font-weight: 600; }
        .tjs-section-heading { border-top: 0 !important; }
        .tjs-section-heading > .acf-label label { font-size: 17px; color: #1d2a6b; padding-top: 14px; }
        .tjs-section-heading .acf-input { color: #646970; line-height: 1.7; }
        .acf-repeater .acf-actions .acf-button { font-size: 13px; padding: 4px 14px; }
    </style>
    <?php
});
