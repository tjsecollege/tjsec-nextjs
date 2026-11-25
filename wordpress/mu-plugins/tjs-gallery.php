<?php
/**
 * Plugin Name: TJS Gallery
 * Description: Editing screen for the website's Campus Life → Gallery page (tjs-nextjs /campus-life/gallery): events with photos, shown year-wise like a department's Symposium section. Read via GET /wp-json/tjs/v1/gallery.
 * Version: 1.0.0
 *
 * Requires "Secure Custom Fields" and reuses the field builders from tjs-departments.php
 * (mu-plugins load alphabetically, so that file is already loaded here).
 */

if (!defined('ABSPATH')) {
    exit;
}

const TJS_GALLERY_ID = 'gallery'; // SCF "post id" the options are stored under

// Nested under the "Campus Life" menu (tjs-campus-life.php) to match the website.
add_action('acf/init', function () {
    if (!function_exists('acf_add_options_sub_page')) {
        return;
    }
    acf_add_options_sub_page([
        'page_title' => 'Gallery Page',
        'menu_title' => 'Gallery',
        'menu_slug' => 'tjs-gallery',
        'parent_slug' => 'tjs-campus-life',
        'capability' => 'edit_posts',
        'post_id' => TJS_GALLERY_ID,
        'update_button' => 'Save Gallery',
        'updated_message' => 'Gallery saved. Changes will appear on the website shortly.',
    ]);
});

function tjs_gallery_fields() {
    return [
        tjs_heading('Gallery', 'Each event is shown with its photos (a slider) and write-up, grouped by year — newest year first, newest date first within a year. Use <strong>+ Add Event</strong>, drag the ☰ handle to re-order, <strong>–</strong> to remove. Click <strong>Save Gallery</strong> when done.'),
        tjs_editor('intro', 'Intro text (optional, shown above the events)'),
        tjs_event_repeater('events', 'Events', '+ Add Event', [
            tjs_repeater('videos', 'Videos (optional)', '+ Add Video', [
                tjs_file('file', 'Video (MP4)', ['required' => 1, 'mime_types' => 'mp4, webm', 'instructions' => 'Short clips work best (a few MB, like WhatsApp videos). Shown under the photos.']),
            ], ['layout' => 'table']),
        ], ['instructions' => 'The date decides the year tab; events without a date go under “Other”.']),
    ];
}

add_action('acf/include_fields', function () {
    if (!function_exists('acf_add_local_field_group') || !function_exists('tjs_assign_keys')) {
        return;
    }
    acf_add_local_field_group([
        'key' => 'group_tjs_gallery',
        'title' => 'Gallery',
        'fields' => tjs_assign_keys(tjs_gallery_fields(), 'tjsgal'),
        'location' => [[['param' => 'options_page', 'operator' => '==', 'value' => 'tjs-gallery']]],
        'style' => 'seamless',
        'label_placement' => 'top',
        'instruction_placement' => 'label',
    ]);
});

function tjs_gallery_field_names() {
    $names = [];
    foreach (tjs_gallery_fields() as $f) {
        if ($f['name'] !== '' && !in_array($f['type'], ['tab', 'message'], true)) {
            $names[] = $f['name'];
        }
    }
    return $names;
}

add_action('rest_api_init', function () {
    register_rest_route('tjs/v1', '/gallery', [
        [
            'methods' => 'GET',
            'permission_callback' => '__return_true',
            'callback' => function () {
                $out = [];
                foreach (tjs_gallery_field_names() as $name) {
                    $out[$name] = get_field($name, TJS_GALLERY_ID);
                }
                return $out;
            },
        ],
        [
            // Admins only, used for content imports.
            'methods' => 'POST',
            'permission_callback' => function () {
                return current_user_can('manage_options');
            },
            'callback' => function (WP_REST_Request $request) {
                $body = (array) $request->get_json_params();
                foreach (tjs_gallery_field_names() as $name) {
                    if (array_key_exists($name, $body)) {
                        update_field('field_tjsgal_' . $name, $body[$name], TJS_GALLERY_ID);
                    }
                }
                return ['saved' => true];
            },
        ],
    ]);
});

add_action('admin_head', function () {
    $screen = get_current_screen();
    if (!$screen || strpos($screen->id, 'tjs-gallery') === false) {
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
