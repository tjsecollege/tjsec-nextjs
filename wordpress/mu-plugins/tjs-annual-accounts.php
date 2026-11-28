<?php
/**
 * Plugin Name: TJS Annual Accounts
 * Description: Editing screen for the website's About → Annual Accounts page (tjs-nextjs /about/annual-accounts). Same layout as Approval & Affiliations: categories in a left-hand menu (e.g. Audited Statements, Income & Expenditure) and, inside each, one PDF per year tab. Read via GET /wp-json/tjs/v1/annual-accounts.
 * Version: 1.0.0
 *
 * Requires "Secure Custom Fields" and reuses the field builders from tjs-departments.php
 * (mu-plugins load alphabetically, so that file is already loaded here).
 */

if (!defined('ABSPATH')) {
    exit;
}

const TJS_ANNUAL_ACCOUNTS_ID = 'annual_accounts'; // SCF "post id" the options are stored under

// Nested under the "About" menu (tjs-about.php), like Approval & Affiliation.
add_action('acf/init', function () {
    if (!function_exists('acf_add_options_sub_page')) {
        return;
    }
    acf_add_options_sub_page([
        'page_title' => 'Annual Accounts',
        'menu_title' => 'Annual Accounts',
        'menu_slug' => 'tjs-annual-accounts',
        'parent_slug' => 'tjs-about',
        'capability' => 'edit_posts',
        'post_id' => TJS_ANNUAL_ACCOUNTS_ID,
        'update_button' => 'Save Annual Accounts Page',
        'updated_message' => 'Annual Accounts page saved. Changes will appear on the website shortly.',
    ]);
});

function tjs_annual_accounts_fields() {
    return [
        tjs_heading('How to edit this page', 'Each <strong>category</strong> is one item in the left-hand menu of the Annual Accounts page (e.g. Audited Statements, Income &amp; Expenditure, Balance Sheet). Inside a category, each <strong>document</strong> becomes a year tab with its PDF. The first document opens by default, so add the newest year at the top (drag the ☰ handle to re-order). Click <strong>Save Annual Accounts Page</strong> when done. Until something is added, the website shows “Documents will be added soon.”'),
        tjs_text('page_title', 'Page heading', ['placeholder' => 'e.g. Annual Accounts']),
        tjs_repeater('categories', 'Categories', '+ Add Category', [
            tjs_text('label', 'Sidebar name', ['required' => 1, 'placeholder' => 'e.g. Audited Statements', 'wrapper' => ['width' => '35']]),
            tjs_text('title', 'Heading (optional)', ['placeholder' => 'e.g. Audited Statement of Accounts', 'instructions' => 'Leave empty to use the sidebar name.', 'wrapper' => ['width' => '65']]),
            tjs_repeater('documents', 'Documents', '+ Add Document', [
                tjs_text('tab', 'Tab label', ['required' => 1, 'placeholder' => 'e.g. 2025-26', 'wrapper' => ['width' => '30']]),
                tjs_file('file', 'File (PDF)', ['required' => 1, 'mime_types' => 'pdf', 'instructions' => '', 'wrapper' => ['width' => '70']]),
            ], ['layout' => 'table']),
        ], ['collapsed' => 'label']),
    ];
}

add_action('acf/include_fields', function () {
    if (!function_exists('acf_add_local_field_group') || !function_exists('tjs_assign_keys')) {
        return;
    }
    acf_add_local_field_group([
        'key' => 'group_tjs_annual_accounts',
        'title' => 'Annual Accounts Content',
        'fields' => tjs_assign_keys(tjs_annual_accounts_fields(), 'tjsaa'),
        'location' => [[['param' => 'options_page', 'operator' => '==', 'value' => 'tjs-annual-accounts']]],
        'style' => 'seamless',
        'label_placement' => 'top',
        'instruction_placement' => 'label',
    ]);
});

// GET (public) / POST (admins, used for bulk imports)
add_action('rest_api_init', function () {
    register_rest_route('tjs/v1', '/annual-accounts', [
        [
            'methods' => 'GET',
            'permission_callback' => '__return_true',
            'callback' => function () {
                return [
                    'page_title' => get_field('page_title', TJS_ANNUAL_ACCOUNTS_ID) ?: '',
                    'categories' => get_field('categories', TJS_ANNUAL_ACCOUNTS_ID) ?: [],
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
                foreach (['page_title', 'categories'] as $name) {
                    if (array_key_exists($name, $body)) {
                        update_field('field_tjsaa_' . $name, $body[$name], TJS_ANNUAL_ACCOUNTS_ID);
                    }
                }
                return ['saved' => true];
            },
        ],
    ]);
});

add_action('admin_head', function () {
    $screen = get_current_screen();
    if (!$screen || strpos($screen->id, 'tjs-annual-accounts') === false) {
        return;
    }
    ?>
    <style>
        .tjs-section-heading { border-top: 0 !important; }
        .tjs-section-heading > .acf-label label { font-size: 17px; color: #1d2a6b; }
        .acf-repeater .acf-actions .acf-button { font-size: 13px; padding: 4px 14px; }
    </style>
    <?php
});
