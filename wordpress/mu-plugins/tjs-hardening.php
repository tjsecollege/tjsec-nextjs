<?php
/**
 * Plugin Name: TJS Hardening
 * Description: Security settings for admin.tjsec.ac.in, which only serves the website's content (tjs-nextjs) and the admin: XML-RPC off, usernames not discoverable (?author=, author pages, users sitemap, oEmbed), WordPress version not shown, and security headers on pages and the admin.
 * Version: 1.0.0
 *
 * Nothing here affects the REST API the website and the import scripts use (application passwords).
 */

if (!defined('ABSPATH')) {
    exit;
}

/* 1. XML-RPC: not used. It allows many password guesses per request (system.multicall),
 *    even with the login page hidden, so it is refused outright. */
if (defined('XMLRPC_REQUEST') && XMLRPC_REQUEST) {
    status_header(403);
    header('Content-Type: text/plain; charset=UTF-8');
    exit('XML-RPC is disabled.');
}
add_filter('xmlrpc_enabled', '__return_false');
add_filter('xmlrpc_methods', '__return_empty_array');
remove_action('wp_head', 'rsd_link');
add_filter('wp_headers', function ($headers) {
    unset($headers['X-Pingback']);
    return $headers;
});

/* 2. Usernames: ?author=N used to redirect to /author/<username>/. */
add_action('init', function () {
    if (!is_admin() && isset($_GET['author']) && !wp_doing_ajax()) {
        wp_safe_redirect(home_url('/'), 301);
        exit;
    }
}, 1);
add_action('template_redirect', function () {
    if (is_author()) { // author archives show the username in the URL
        wp_safe_redirect(home_url('/'), 301);
        exit;
    }
}, 1);
add_filter('wp_sitemaps_add_provider', function ($provider, $name) {
    return $name === 'users' ? false : $provider;
}, 10, 2);
add_filter('oembed_response_data', function ($data) {
    unset($data['author_name'], $data['author_url']);
    return $data;
});

/* 3. WordPress version: not printed in pages or feeds. */
remove_action('wp_head', 'wp_generator');
add_filter('the_generator', '__return_empty_string');

/* 4. Security headers on pages, the login screen and the admin. (Uploaded files such as
 *    the PDFs the website shows in frames are served directly and are not affected.) */
function tjs_security_headers() {
    if (headers_sent()) {
        return;
    }
    header('X-Frame-Options: SAMEORIGIN');
    header('X-Content-Type-Options: nosniff');
    header('Referrer-Policy: strict-origin-when-cross-origin');
    header('Permissions-Policy: camera=(), microphone=(), geolocation=()');
    if (is_ssl()) {
        header('Strict-Transport-Security: max-age=31536000');
    }
}
add_action('send_headers', 'tjs_security_headers');
add_action('login_init', 'tjs_security_headers');
add_action('admin_init', 'tjs_security_headers');
add_filter('rest_post_dispatch', function ($response) {
    if ($response instanceof WP_REST_Response) {
        $response->header('X-Content-Type-Options', 'nosniff');
    }
    return $response;
});
