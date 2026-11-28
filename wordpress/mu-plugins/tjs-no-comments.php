<?php
/**
 * Plugin Name: TJS No Comments
 * Description: Turns WordPress comments and pingbacks off everywhere. The website (tjs-nextjs) never shows comments, so the only comments that arrived were spam. Blocks new comments (form, REST and XML-RPC) and removes Comments from the admin menu, the top bar, the dashboard and the post editor.
 * Version: 1.0.0
 */

if (!defined('ABSPATH')) {
    exit;
}

// No post type supports comments or trackbacks.
add_action('init', function () {
    foreach (get_post_types() as $type) {
        if (post_type_supports($type, 'comments')) {
            remove_post_type_support($type, 'comments');
        }
        if (post_type_supports($type, 'trackbacks')) {
            remove_post_type_support($type, 'trackbacks');
        }
    }
}, 100);

// Always closed, and existing comments are never returned.
add_filter('comments_open', '__return_false', 20);
add_filter('pings_open', '__return_false', 20);
add_filter('comments_array', '__return_empty_array', 10);

// Block every way in: the classic form (wp-comments-post.php), REST and XML-RPC pingbacks.
add_action('pre_comment_on_post', function () {
    wp_die('Comments are closed.', 'Comments are closed', ['response' => 403]);
});
add_filter('rest_endpoints', function ($endpoints) {
    foreach (array_keys($endpoints) as $route) {
        if (strpos($route, '/wp/v2/comments') === 0) {
            unset($endpoints[$route]);
        }
    }
    return $endpoints;
});
add_filter('xmlrpc_methods', function ($methods) {
    unset($methods['pingback.ping'], $methods['pingback.extensions.getPingbacks']);
    return $methods;
});
add_filter('wp_headers', function ($headers) {
    unset($headers['X-Pingback']);
    return $headers;
});

// Admin: no Comments menu, page, dashboard box or top-bar bubble.
add_action('admin_menu', function () {
    remove_menu_page('edit-comments.php');
    remove_submenu_page('options-general.php', 'options-discussion.php');
}, 999);
add_action('admin_init', function () {
    global $pagenow;
    if (in_array($pagenow, ['edit-comments.php', 'comment.php', 'options-discussion.php'], true)) {
        wp_safe_redirect(admin_url());
        exit;
    }
    remove_meta_box('dashboard_recent_comments', 'dashboard', 'normal');
});
add_action('admin_bar_menu', function ($bar) {
    $bar->remove_node('comments');
}, 999);
