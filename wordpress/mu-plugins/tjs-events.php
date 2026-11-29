<?php
/**
 * Plugin Name: TJS Events
 * Description: Editing screen for the website's Events page (tjs-nextjs /events) and the home page's "Upcoming Campus Events" cards and scrolling "Upcoming Events" bar. One list of events; the website files each under Upcoming or Past by its date. Read via GET /wp-json/tjs/v1/events.
 * Version: 1.0.0
 *
 * Requires "Secure Custom Fields" and reuses the field builders from tjs-departments.php
 * (mu-plugins load alphabetically, so that file is already loaded here).
 */

if (!defined('ABSPATH')) {
    exit;
}

const TJS_EVENTS_ID = 'events'; // SCF "post id" the options are stored under

add_action('acf/init', function () {
    if (!function_exists('acf_add_options_page')) {
        return;
    }
    acf_add_options_page([
        'page_title' => 'Events',
        'menu_title' => 'Events',
        'menu_slug' => 'tjs-events',
        'capability' => 'edit_posts',
        'icon_url' => 'dashicons-calendar-alt',
        'position' => 10,
        'post_id' => TJS_EVENTS_ID,
        'redirect' => false,
        'update_button' => 'Save Events',
        'updated_message' => 'Events saved. Changes will appear on the website shortly.',
    ]);
});

function tjs_events_fields() {
    return [
        tjs_heading('How to edit Events', 'Add one row per event with <strong>+ Add Event</strong>; drag the ☰ handle to re-order and use <strong>–</strong> to remove. Click <strong>Save Events</strong> when done.<br>• An event stays under <strong>Upcoming Events</strong> until its date (or end date) has passed, then moves to <strong>Past Events</strong> by itself. Events without a date show “Date to be announced” and stay upcoming.<br>• The home page shows the next 4 upcoming events (soonest first). When nothing is upcoming, it shows the 4 most recent past events instead.<br>• After an event, add its photos (and report) to the same row — they appear in the event’s popup on the website.'),
        tjs_repeater('events', 'Events', '+ Add Event', [
            tjs_text('title', 'Event name', ['required' => 1, 'placeholder' => 'e.g. Technical Symposium 2026']),
            tjs_date('start_date', 'Date', array_merge(tjs_half(), ['instructions' => 'Leave empty if the date is not fixed yet.'])),
            tjs_date('end_date', 'End date (only if more than one day)', tjs_half()),
            tjs_text('time', 'Time (optional)', array_merge(tjs_half(), ['placeholder' => 'e.g. 10:00 AM – 4:00 PM'])),
            tjs_text('venue', 'Venue (optional)', array_merge(tjs_half(), ['placeholder' => 'T.J.S Engineering College', 'instructions' => 'Shows “T.J.S Engineering College” when empty.'])),
            tjs_text('organiser', 'Organised by (optional)', array_merge(tjs_half(), ['placeholder' => 'e.g. Department of CSE / Students Club'])),
            tjs_f('true_false', 'in_ticker', 'Show in the home page “Upcoming Events” bar', array_merge(tjs_half(), [
                'ui' => 1,
                'default_value' => 1,
                'instructions' => 'The scrolling bar at the bottom of the home page. Shown only while the event is upcoming.',
            ])),
            tjs_image('image', 'Cover photo', ['instructions' => 'Shown on the event card. Landscape photos look best. When empty, the first event photo is used.']),
            tjs_editor('description', 'About the event (optional)', ['media_upload' => 0, 'instructions' => 'Bold, lists, links and headings show on the website as formatted here. Add photos below under Event photos.']),
            tjs_f('url', 'register_link', 'Registration link (optional)', array_merge(tjs_half(), ['placeholder' => 'https://…', 'instructions' => 'Shows a “Register” button while the event is upcoming.'])),
            tjs_file('document', 'Brochure / Report (optional)', array_merge(tjs_half(), ['mime_types' => 'pdf', 'instructions' => 'PDF — e.g. the brochure before the event, the report after it.'])),
            tjs_gallery('photos', 'Event photos (optional)', ['instructions' => 'Add photos after the event. Click "Add to gallery" to upload or pick photos; drag photos to change their order.']),
        ], ['collapsed' => 'title']),
    ];
}

add_action('acf/include_fields', function () {
    if (!function_exists('acf_add_local_field_group') || !function_exists('tjs_assign_keys')) {
        return;
    }
    acf_add_local_field_group([
        'key' => 'group_tjs_events',
        'title' => 'Events',
        'fields' => tjs_assign_keys(tjs_events_fields(), 'tjsev'),
        'location' => [[['param' => 'options_page', 'operator' => '==', 'value' => 'tjs-events']]],
        'style' => 'seamless',
        'label_placement' => 'top',
        'instruction_placement' => 'label',
    ]);
});

function tjs_events_field_names() {
    $names = [];
    foreach (tjs_events_fields() as $f) {
        if ($f['name'] !== '' && !in_array($f['type'], ['tab', 'message'], true)) {
            $names[] = $f['name'];
        }
    }
    return $names;
}

add_action('rest_api_init', function () {
    register_rest_route('tjs/v1', '/events', [
        [
            'methods' => 'GET',
            'permission_callback' => '__return_true',
            'callback' => function () {
                $out = [];
                foreach (tjs_events_field_names() as $name) {
                    $out[$name] = get_field($name, TJS_EVENTS_ID);
                }
                // The description is edited as formatted text: description_html carries it as
                // HTML; description stays plain text (paragraphs as blank lines) for readers
                // that expect text.
                if (is_array($out['events'])) {
                    foreach ($out['events'] as &$event) {
                        $html = (string) ($event['description'] ?? '');
                        $event['description_html'] = $html;
                        $text = preg_replace('#<br\s*/?>#i', "\n", $html);
                        $text = preg_replace('#</(p|div|h[1-6]|li|ul|ol)>#i', "\n\n", $text);
                        $text = html_entity_decode(wp_strip_all_tags($text), ENT_QUOTES, 'UTF-8');
                        $event['description'] = trim(preg_replace("/\n{3,}/", "\n\n", preg_replace("/[ \t]+\n/", "\n", $text)));
                    }
                    unset($event);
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
                foreach (tjs_events_field_names() as $name) {
                    if (array_key_exists($name, $body)) {
                        update_field('field_tjsev_' . $name, $body[$name], TJS_EVENTS_ID);
                    }
                }
                return ['saved' => true];
            },
        ],
    ]);
});

add_action('admin_head', function () {
    $screen = get_current_screen();
    if (!$screen || strpos($screen->id, 'tjs-events') === false) {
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
