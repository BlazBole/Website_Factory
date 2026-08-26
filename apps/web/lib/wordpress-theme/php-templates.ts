function applyTokens(template: string, tokens: Record<string, string>): string {
  let rendered = template;
  for (const [token, value] of Object.entries(tokens)) {
    rendered = rendered.replaceAll(`__${token}__`, value);
  }
  return `${rendered.trim()}\n`;
}

export function renderFunctionsPhp(textDomain: string): string {
  return applyTokens(
    String.raw`<?php
/**
 * Website Factory generated theme bootstrap.
 *
 * @package Website_Factory_Client_Theme
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'WF_THEME_VERSION', '3.0.0' );
define( 'WF_THEME_TEXT_DOMAIN', '__TEXT_DOMAIN__' );
define( 'WF_THEME_DIR', get_template_directory() );
define( 'WF_THEME_URI', get_template_directory_uri() );

require_once WF_THEME_DIR . '/inc/content.php';
require_once WF_THEME_DIR . '/inc/setup.php';
require_once WF_THEME_DIR . '/inc/customizer.php';
require_once WF_THEME_DIR . '/inc/forminator.php';
require_once WF_THEME_DIR . '/inc/seo.php';
require_once WF_THEME_DIR . '/inc/admin.php';`,
    { TEXT_DOMAIN: textDomain },
  );
}

export function renderSiteConfigPhp(base64Config: string): string {
  return applyTokens(
    String.raw`<?php
/**
 * Machine-generated defaults from Website Factory.
 *
 * WordPress Customizer values are stored as theme mods and override these
 * defaults, so client edits survive a future upload of the same theme folder.
 *
 * @package Website_Factory_Client_Theme
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wf_encoded_config = '__BASE64_CONFIG__';
$wf_decoded_config = base64_decode( $wf_encoded_config, true );

if ( false === $wf_decoded_config ) {
	return array();
}

$wf_theme_config = json_decode( $wf_decoded_config, true );
return is_array( $wf_theme_config ) ? $wf_theme_config : array();`,
    { BASE64_CONFIG: base64Config },
  );
}

export function renderContentPhp(): string {
  return `${String.raw`<?php
/**
 * Content, routing and icon helpers.
 *
 * @package Website_Factory_Client_Theme
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function wf_theme_defaults() {
	static $defaults = null;
	if ( null === $defaults ) {
		$loaded   = require WF_THEME_DIR . '/inc/site-config.php';
		$defaults = is_array( $loaded ) ? $loaded : array();
	}
	return $defaults;
}

function wf_theme_default( $key, $fallback = '' ) {
	$defaults = wf_theme_defaults();
	return array_key_exists( $key, $defaults ) ? $defaults[ $key ] : $fallback;
}

function wf_theme_get( $key, $fallback = '' ) {
	$value = get_theme_mod( $key, wf_theme_default( $key, $fallback ) );
	return is_string( $value ) || is_numeric( $value ) ? (string) $value : $fallback;
}

function wf_theme_get_int( $key, $fallback = 0 ) {
	return absint( get_theme_mod( $key, wf_theme_default( $key, $fallback ) ) );
}

function wf_theme_sanitize_variant( $value ) {
	$allowed = array( 'slate', 'warm', 'emerald' );
	return in_array( $value, $allowed, true ) ? $value : 'slate';
}

function wf_theme_sanitize_experience( $value ) {
	$allowed = array( 'expert', 'appointment', 'rapid_service', 'project_showcase', 'local_business' );
	return in_array( $value, $allowed, true ) ? $value : 'expert';
}

function wf_theme_sanitize_booking_mode( $value ) {
	$allowed = array( 'auto', 'forminator', 'external', 'shortcode' );
	return in_array( $value, $allowed, true ) ? $value : 'auto';
}

function wf_theme_experience() {
	return wf_theme_sanitize_experience( wf_theme_get( 'wf_experience_profile', 'expert' ) );
}

function wf_theme_business_name() {
	$name = trim( wf_theme_get( 'wf_business_name', get_bloginfo( 'name' ) ) );
	return '' !== $name ? $name : get_bloginfo( 'name' );
}

function wf_theme_phone_href() {
	$phone = preg_replace( '/[^+0-9]/', '', wf_theme_get( 'wf_phone' ) );
	return $phone ? 'tel:' . $phone : '';
}

function wf_theme_email_href() {
	$email = sanitize_email( wf_theme_get( 'wf_email' ) );
	return $email ? 'mailto:' . $email : '';
}

function wf_theme_location() {
	$parts = array_filter( array( trim( wf_theme_get( 'wf_address' ) ), trim( wf_theme_get( 'wf_city' ) ) ) );
	return implode( ', ', $parts );
}

function wf_theme_section_url( $section ) {
	$section = sanitize_title( $section );
	return is_front_page() ? '#' . $section : home_url( '/#' . $section );
}

function wf_theme_services_anchor() {
	return 'local_business' === wf_theme_experience() ? 'ponudba' : 'storitve';
}

function wf_theme_experience_anchor() {
	$anchors = array(
		'expert'           => 'proces',
		'appointment'      => 'termin',
		'rapid_service'    => 'hiter-stik',
		'project_showcase' => 'izvedbe',
		'local_business'   => 'obisk',
	);
	$profile = wf_theme_experience();
	return isset( $anchors[ $profile ] ) ? $anchors[ $profile ] : 'proces';
}

function wf_theme_primary_href() {
	$profile = wf_theme_experience();
	if ( 'rapid_service' === $profile && wf_theme_phone_href() ) {
		return wf_theme_phone_href();
	}
	if ( 'appointment' === $profile ) {
		return wf_theme_section_url( 'termin' );
	}
	if ( 'project_showcase' === $profile ) {
		return wf_theme_section_url( 'projekt' );
	}
	if ( 'local_business' === $profile ) {
		return wf_theme_section_url( 'obisk' );
	}
	return wf_theme_section_url( 'kontakt' );
}

function wf_theme_content_items( $prefix, $maximum, $title_suffix = 'title', $text_suffix = 'text' ) {
	$items = array();
	for ( $index = 1; $index <= $maximum; $index++ ) {
		$title = trim( wf_theme_get( $prefix . '_' . $index . '_' . $title_suffix ) );
		$text  = trim( wf_theme_get( $prefix . '_' . $index . '_' . $text_suffix ) );
		if ( '' === $title && '' === $text ) {
			continue;
		}
		$items[] = array( 'title' => $title, 'text' => $text );
	}
	return $items;
}

function wf_theme_logo_initial() {
	$name = wf_theme_business_name();
	return function_exists( 'mb_substr' ) ? mb_strtoupper( mb_substr( $name, 0, 1 ) ) : strtoupper( substr( $name, 0, 1 ) );
}

function wf_theme_icon( $name ) {
	$icons = array(
		'arrow'    => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
		'calendar' => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13H4V6a1 1 0 0 1 1-1Z"/><path d="M8 13h3v3H8z"/></svg>',
		'call'     => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 4.5 10 8l-2 2.2c1.2 2.5 3.1 4.4 5.6 5.6l2.2-2 3.7 2.7c.4.3.6.9.4 1.4-.5 1.4-1.9 2.3-3.4 2.1C9.6 19.1 4.9 14.4 4 7.5c-.2-1.5.7-2.9 2.1-3.4.5-.2 1.1 0 1.4.4Z"/></svg>',
		'check'    => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>',
		'document' => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v5h5M10 13h5M10 17h5"/></svg>',
		'location' => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s6-5.2 6-11a6 6 0 1 0-12 0c0 5.8 6 11 6 11Z"/><circle cx="12" cy="10" r="2"/></svg>',
		'mail'     => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>',
		'menu'     => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
		'spark'    => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 1.4 4.2L18 9l-4.6 1.8L12 15l-1.4-4.2L6 9l4.6-1.8L12 3Z"/><path d="m18.5 14 .8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z"/></svg>',
		'tools'    => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14.5 6.5 3-3a4 4 0 0 1-5 5l-7.8 7.8a2 2 0 1 0 2.9 2.9l7.7-7.8a4 4 0 0 1 5-5l-3 3"/></svg>',
	);
	return isset( $icons[ $name ] ) ? $icons[ $name ] : $icons['spark'];
}
`.trim()}\n`;
}

export function renderSetupPhp(): string {
  return `${String.raw`<?php
/** Theme setup and assets. */
if ( ! defined( 'ABSPATH' ) ) { exit; }

function wf_theme_setup() {
	load_theme_textdomain( WF_THEME_TEXT_DOMAIN, WF_THEME_DIR . '/languages' );
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'automatic-feed-links' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'align-wide' );
	add_theme_support( 'editor-styles' );
	add_editor_style( 'style.css' );
	add_theme_support( 'custom-logo', array( 'height' => 120, 'width' => 420, 'flex-height' => true, 'flex-width' => true ) );
	add_theme_support( 'html5', array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script' ) );
}
add_action( 'after_setup_theme', 'wf_theme_setup' );

function wf_theme_enqueue_assets() {
	$style_path  = WF_THEME_DIR . '/style.css';
	$script_path = WF_THEME_DIR . '/assets/js/site.js';
	wp_enqueue_style( 'wf-theme-style', get_stylesheet_uri(), array(), file_exists( $style_path ) ? (string) filemtime( $style_path ) : WF_THEME_VERSION );
	wp_enqueue_script( 'wf-theme-site', WF_THEME_URI . '/assets/js/site.js', array(), file_exists( $script_path ) ? (string) filemtime( $script_path ) : WF_THEME_VERSION, true );
}
add_action( 'wp_enqueue_scripts', 'wf_theme_enqueue_assets' );

function wf_theme_body_classes( $classes ) {
	$classes[] = 'wf-client-theme';
	$classes[] = 'wf-palette-' . sanitize_html_class( wf_theme_sanitize_variant( wf_theme_get( 'wf_theme_variant', 'slate' ) ) );
	$classes[] = 'wf-profile-' . sanitize_html_class( wf_theme_experience() );
	return $classes;
}
add_filter( 'body_class', 'wf_theme_body_classes' );
`.trim()}\n`;
}

export function renderCustomizerPhp(): string {
  return `${String.raw`<?php
/** Client-editable Customizer settings. */
if ( ! defined( 'ABSPATH' ) ) { exit; }

function wf_theme_sanitize_shortcode_setting( $value ) {
	$value = wp_strip_all_tags( (string) $value );
	$value = preg_replace( '/[\x00-\x1F\x7F]/u', ' ', $value );
	$value = trim( preg_replace( '/\s+/', ' ', $value ) );
	return function_exists( 'mb_substr' ) ? mb_substr( $value, 0, 500 ) : substr( $value, 0, 500 );
}

function wf_theme_customizer_schema() {
	$schema = array(
		'wf_brand_section' => array(
			'title' => __( 'Podjetje, dizajn in kontakt', WF_THEME_TEXT_DOMAIN ),
			'description' => __( 'Osnovni podatki, barvna tema in avtomatsko izbrana prodajna predloga.', WF_THEME_TEXT_DOMAIN ),
			'fields' => array(
				array( 'id' => 'wf_business_name', 'label' => __( 'Prikazno ime podjetja', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_legal_name', 'label' => __( 'Polno pravno ime', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_phone', 'label' => __( 'Telefon', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_email', 'label' => __( 'E-pošta', WF_THEME_TEXT_DOMAIN ), 'type' => 'email', 'sanitize' => 'sanitize_email' ),
				array( 'id' => 'wf_website_url', 'label' => __( 'Spletni naslov', WF_THEME_TEXT_DOMAIN ), 'type' => 'url', 'sanitize' => 'esc_url_raw' ),
				array( 'id' => 'wf_address', 'label' => __( 'Naslov', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_city', 'label' => __( 'Poštna številka in kraj', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_theme_variant', 'label' => __( 'Barvna tema', WF_THEME_TEXT_DOMAIN ), 'type' => 'select', 'sanitize' => 'wf_theme_sanitize_variant', 'choices' => array( 'slate' => __( 'Executive / modra', WF_THEME_TEXT_DOMAIN ), 'warm' => __( 'Atelier / topla', WF_THEME_TEXT_DOMAIN ), 'emerald' => __( 'Serene / smaragdna', WF_THEME_TEXT_DOMAIN ) ) ),
				array( 'id' => 'wf_experience_profile', 'label' => __( 'Prodajna predloga', WF_THEME_TEXT_DOMAIN ), 'type' => 'select', 'sanitize' => 'wf_theme_sanitize_experience', 'choices' => array( 'expert' => __( 'Strokovni lead', WF_THEME_TEXT_DOMAIN ), 'appointment' => __( 'Rezervacija termina', WF_THEME_TEXT_DOMAIN ), 'rapid_service' => __( 'Hiter klic / servis', WF_THEME_TEXT_DOMAIN ), 'project_showcase' => __( 'Predstavitev projektov', WF_THEME_TEXT_DOMAIN ), 'local_business' => __( 'Lokalni obisk / ponudba', WF_THEME_TEXT_DOMAIN ) ) ),
			),
		),
		'wf_navigation_section' => array(
			'title' => __( 'Navigacija', WF_THEME_TEXT_DOMAIN ),
			'fields' => array(
				array( 'id' => 'wf_nav_services', 'label' => __( 'Prva povezava', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_nav_experience', 'label' => __( 'Druga povezava', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_nav_about', 'label' => __( 'Tretja povezava', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_nav_contact', 'label' => __( 'Kontaktni gumb', WF_THEME_TEXT_DOMAIN ) ),
			),
		),
		'wf_hero_section' => array(
			'title' => __( 'Uvodna sekcija', WF_THEME_TEXT_DOMAIN ),
			'fields' => array(
				array( 'id' => 'wf_hero_kicker', 'label' => __( 'Opis pod logotipom', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_hero_eyebrow', 'label' => __( 'Nadnaslov', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_hero_headline', 'label' => __( 'Glavni naslov', WF_THEME_TEXT_DOMAIN ), 'type' => 'textarea' ),
				array( 'id' => 'wf_hero_subheadline', 'label' => __( 'Uvodno besedilo', WF_THEME_TEXT_DOMAIN ), 'type' => 'textarea' ),
				array( 'id' => 'wf_hero_primary_cta', 'label' => __( 'Glavni gumb', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_hero_secondary_cta', 'label' => __( 'Drugi gumb', WF_THEME_TEXT_DOMAIN ) ),
			),
		),
		'wf_services_section' => array(
			'title' => __( 'Storitve / ponudba', WF_THEME_TEXT_DOMAIN ),
			'fields' => array(
				array( 'id' => 'wf_services_eyebrow', 'label' => __( 'Nadnaslov', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_services_title', 'label' => __( 'Naslov', WF_THEME_TEXT_DOMAIN ), 'type' => 'textarea' ),
				array( 'id' => 'wf_services_intro', 'label' => __( 'Uvodno besedilo', WF_THEME_TEXT_DOMAIN ), 'type' => 'textarea' ),
			),
		),
		'wf_process_section' => array(
			'title' => __( 'Proces in namenski blok', WF_THEME_TEXT_DOMAIN ),
			'fields' => array(
				array( 'id' => 'wf_experience_eyebrow', 'label' => __( 'Nadnaslov', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_experience_title', 'label' => __( 'Naslov', WF_THEME_TEXT_DOMAIN ), 'type' => 'textarea' ),
				array( 'id' => 'wf_experience_text', 'label' => __( 'Opis', WF_THEME_TEXT_DOMAIN ), 'type' => 'textarea' ),
			),
		),
		'wf_benefits_section' => array( 'title' => __( 'Prednosti', WF_THEME_TEXT_DOMAIN ), 'fields' => array() ),
		'wf_about_section' => array(
			'title' => __( 'O podjetju', WF_THEME_TEXT_DOMAIN ),
			'fields' => array(
				array( 'id' => 'wf_about_eyebrow', 'label' => __( 'Nadnaslov', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_about_title', 'label' => __( 'Naslov', WF_THEME_TEXT_DOMAIN ), 'type' => 'textarea' ),
			),
		),
		'wf_faq_section' => array(
			'title' => __( 'Pogosta vprašanja', WF_THEME_TEXT_DOMAIN ),
			'fields' => array(
				array( 'id' => 'wf_faq_eyebrow', 'label' => __( 'Nadnaslov', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_faq_title', 'label' => __( 'Naslov', WF_THEME_TEXT_DOMAIN ) ),
			),
		),
		'wf_contact_section' => array(
			'title' => __( 'Kontakt in obrazci', WF_THEME_TEXT_DOMAIN ),
			'description' => __( 'Glavni kontaktni obrazec uporablja Forminator. Za termin lahko uporabite Forminator, zunanji URL ali shortcode booking vtičnika.', WF_THEME_TEXT_DOMAIN ),
			'fields' => array(
				array( 'id' => 'wf_contact_eyebrow', 'label' => __( 'Nadnaslov', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_cta_headline', 'label' => __( 'Kontaktni naslov', WF_THEME_TEXT_DOMAIN ), 'type' => 'textarea' ),
				array( 'id' => 'wf_cta_text', 'label' => __( 'Kontaktno besedilo', WF_THEME_TEXT_DOMAIN ), 'type' => 'textarea' ),
				array( 'id' => 'wf_cta_label', 'label' => __( 'Besedilo gumba', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_form_title', 'label' => __( 'Naslov obrazca', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_form_intro', 'label' => __( 'Besedilo nad obrazcem', WF_THEME_TEXT_DOMAIN ), 'type' => 'textarea' ),
				array( 'id' => 'wf_forminator_id', 'label' => __( 'Forminator ID kontaktnega obrazca', WF_THEME_TEXT_DOMAIN ), 'type' => 'number', 'sanitize' => 'absint' ),
				array( 'id' => 'wf_booking_mode', 'label' => __( 'Način rezervacije', WF_THEME_TEXT_DOMAIN ), 'type' => 'select', 'sanitize' => 'wf_theme_sanitize_booking_mode', 'choices' => array( 'auto' => __( 'Samodejno', WF_THEME_TEXT_DOMAIN ), 'forminator' => __( 'Forminator', WF_THEME_TEXT_DOMAIN ), 'external' => __( 'Zunanja booking povezava', WF_THEME_TEXT_DOMAIN ), 'shortcode' => __( 'Shortcode booking vtičnika', WF_THEME_TEXT_DOMAIN ) ) ),
				array( 'id' => 'wf_booking_forminator_id', 'label' => __( 'Forminator ID za rezervacije', WF_THEME_TEXT_DOMAIN ), 'type' => 'number', 'sanitize' => 'absint' ),
				array( 'id' => 'wf_booking_url', 'label' => __( 'Zunanja booking povezava', WF_THEME_TEXT_DOMAIN ), 'type' => 'url', 'sanitize' => 'esc_url_raw' ),
				array( 'id' => 'wf_booking_shortcode', 'label' => __( 'Booking shortcode', WF_THEME_TEXT_DOMAIN ), 'type' => 'textarea', 'sanitize' => 'wf_theme_sanitize_shortcode_setting' ),
				array( 'id' => 'wf_booking_button_label', 'label' => __( 'Besedilo booking gumba', WF_THEME_TEXT_DOMAIN ) ),
			),
		),
		'wf_seo_section' => array(
			'title' => __( 'Osnovni SEO in noga', WF_THEME_TEXT_DOMAIN ),
			'description' => __( 'Ob aktivnem Rank Math, Yoast ali AIOSEO tema ne izpisuje podvojenih fallback oznak.', WF_THEME_TEXT_DOMAIN ),
			'fields' => array(
				array( 'id' => 'wf_seo_title', 'label' => __( 'SEO naslov', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_seo_description', 'label' => __( 'Meta opis', WF_THEME_TEXT_DOMAIN ), 'type' => 'textarea' ),
				array( 'id' => 'wf_footer_note', 'label' => __( 'Besedilo v nogi', WF_THEME_TEXT_DOMAIN ) ),
			),
		),
	);

	for ( $index = 1; $index <= 6; $index++ ) {
		$schema['wf_services_section']['fields'][] = array( 'id' => 'wf_service_' . $index . '_title', 'label' => sprintf( __( 'Storitev %d – naslov', WF_THEME_TEXT_DOMAIN ), $index ) );
		$schema['wf_services_section']['fields'][] = array( 'id' => 'wf_service_' . $index . '_text', 'label' => sprintf( __( 'Storitev %d – opis', WF_THEME_TEXT_DOMAIN ), $index ), 'type' => 'textarea' );
		$schema['wf_benefits_section']['fields'][] = array( 'id' => 'wf_benefit_' . $index . '_title', 'label' => sprintf( __( 'Prednost %d – naslov', WF_THEME_TEXT_DOMAIN ), $index ) );
		$schema['wf_benefits_section']['fields'][] = array( 'id' => 'wf_benefit_' . $index . '_text', 'label' => sprintf( __( 'Prednost %d – opis', WF_THEME_TEXT_DOMAIN ), $index ), 'type' => 'textarea' );
		$schema['wf_faq_section']['fields'][] = array( 'id' => 'wf_faq_' . $index . '_question', 'label' => sprintf( __( 'Vprašanje %d', WF_THEME_TEXT_DOMAIN ), $index ) );
		$schema['wf_faq_section']['fields'][] = array( 'id' => 'wf_faq_' . $index . '_answer', 'label' => sprintf( __( 'Odgovor %d', WF_THEME_TEXT_DOMAIN ), $index ), 'type' => 'textarea' );
	}
	for ( $index = 1; $index <= 3; $index++ ) {
		$schema['wf_about_section']['fields'][] = array( 'id' => 'wf_about_paragraph_' . $index, 'label' => sprintf( __( 'Odstavek %d', WF_THEME_TEXT_DOMAIN ), $index ), 'type' => 'textarea' );
		$schema['wf_process_section']['fields'][] = array( 'id' => 'wf_process_' . $index . '_title', 'label' => sprintf( __( 'Korak %d – naslov', WF_THEME_TEXT_DOMAIN ), $index ) );
		$schema['wf_process_section']['fields'][] = array( 'id' => 'wf_process_' . $index . '_text', 'label' => sprintf( __( 'Korak %d – opis', WF_THEME_TEXT_DOMAIN ), $index ), 'type' => 'textarea' );
	}
	return $schema;
}

function wf_theme_customize_register( $wp_customize ) {
	$wp_customize->add_panel( 'wf_theme_content_panel', array( 'title' => __( 'Website Factory – vsebina', WF_THEME_TEXT_DOMAIN ), 'description' => __( 'Urejajte vsebino in integracije brez poseganja v kodo.', WF_THEME_TEXT_DOMAIN ), 'priority' => 30 ) );
	$priority = 10;
	foreach ( wf_theme_customizer_schema() as $section_id => $section ) {
		$wp_customize->add_section( $section_id, array( 'title' => $section['title'], 'description' => isset( $section['description'] ) ? $section['description'] : '', 'panel' => 'wf_theme_content_panel', 'priority' => $priority ) );
		$priority += 10;
		foreach ( $section['fields'] as $field ) {
			$type = isset( $field['type'] ) ? $field['type'] : 'text';
			$sanitize = isset( $field['sanitize'] ) ? $field['sanitize'] : ( 'textarea' === $type ? 'sanitize_textarea_field' : 'sanitize_text_field' );
			$wp_customize->add_setting( $field['id'], array( 'default' => wf_theme_default( $field['id'] ), 'type' => 'theme_mod', 'capability' => 'edit_theme_options', 'transport' => 'refresh', 'sanitize_callback' => $sanitize ) );
			$control = array( 'label' => $field['label'], 'description' => isset( $field['description'] ) ? $field['description'] : '', 'section' => $section_id, 'type' => $type );
			if ( isset( $field['choices'] ) ) { $control['choices'] = $field['choices']; }
			if ( 'number' === $type ) { $control['input_attrs'] = array( 'min' => 0, 'step' => 1 ); }
			$wp_customize->add_control( $field['id'], $control );
		}
	}
}
add_action( 'customize_register', 'wf_theme_customize_register' );
`.trim()}\n`;
}

export function renderForminatorPhp(): string {
  return `${String.raw`<?php
/** Forminator contact and booking integrations. */
if ( ! defined( 'ABSPATH' ) ) { exit; }

function wf_theme_forminator_available() {
	return shortcode_exists( 'forminator_form' );
}

function wf_theme_render_direct_contact( $show_admin_hint = true ) {
	$email_href = wf_theme_email_href();
	$phone_href = wf_theme_phone_href();
	?>
	<div class="wf-form-fallback">
		<h3><?php echo esc_html( wf_theme_get( 'wf_form_title', __( 'Pošljite povpraševanje', WF_THEME_TEXT_DOMAIN ) ) ); ?></h3>
		<p><?php echo esc_html( wf_theme_get( 'wf_form_intro', __( 'Obrazec bo na voljo po nastavitvi integracije.', WF_THEME_TEXT_DOMAIN ) ) ); ?></p>
		<div class="wf-direct-actions">
			<?php if ( $email_href ) : ?><a class="wf-button wf-button-primary" href="<?php echo esc_url( $email_href ); ?>"><?php echo wf_theme_icon( 'mail' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><?php echo esc_html( wf_theme_get( 'wf_cta_label', __( 'Pošljite povpraševanje', WF_THEME_TEXT_DOMAIN ) ) ); ?></a><?php endif; ?>
			<?php if ( $phone_href ) : ?><a class="wf-button wf-button-light" href="<?php echo esc_url( $phone_href ); ?>"><?php echo wf_theme_icon( 'call' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><?php esc_html_e( 'Pokličite', WF_THEME_TEXT_DOMAIN ); ?></a><?php endif; ?>
		</div>
		<?php if ( $show_admin_hint && current_user_can( 'edit_theme_options' ) ) : ?>
			<p class="wf-admin-hint"><?php echo wp_kses_post( sprintf( __( 'Skrbnik: povežite obrazec v <a href="%s">nastavitvah teme</a>.', WF_THEME_TEXT_DOMAIN ), esc_url( admin_url( 'customize.php?autofocus[section]=wf_contact_section' ) ) ) ); ?></p>
		<?php endif; ?>
	</div>
	<?php
}

function wf_theme_render_contact_form() {
	$form_id = wf_theme_get_int( 'wf_forminator_id' );
	if ( $form_id > 0 && wf_theme_forminator_available() ) {
		echo do_shortcode( '[forminator_form id="' . absint( $form_id ) . '"]' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Trusted plugin shortcode output.
		return;
	}
	wf_theme_render_direct_contact();
}

function wf_theme_render_booking() {
	$mode       = wf_theme_sanitize_booking_mode( wf_theme_get( 'wf_booking_mode', 'auto' ) );
	$form_id    = wf_theme_get_int( 'wf_booking_forminator_id' );
	$contact_id = wf_theme_get_int( 'wf_forminator_id' );
	$url        = esc_url_raw( wf_theme_get( 'wf_booking_url' ) );
	$shortcode  = trim( wf_theme_get( 'wf_booking_shortcode' ) );

	if ( 'auto' === $mode ) {
		if ( $shortcode ) { $mode = 'shortcode'; }
		elseif ( $url ) { $mode = 'external'; }
		elseif ( $form_id > 0 || $contact_id > 0 ) { $mode = 'forminator'; }
	}

	if ( 'shortcode' === $mode && $shortcode ) {
		echo '<div class="wf-booking-provider">';
		echo do_shortcode( $shortcode ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Administrator-controlled trusted plugin shortcode.
		echo '</div>';
		return;
	}

	if ( 'external' === $mode && $url ) {
		?>
		<div class="wf-booking-provider"><p><?php esc_html_e( 'Rezervacijo dokončajte v povezanem sistemu.', WF_THEME_TEXT_DOMAIN ); ?></p><a class="wf-button wf-button-primary" href="<?php echo esc_url( $url ); ?>" target="_blank" rel="noopener noreferrer"><?php echo esc_html( wf_theme_get( 'wf_booking_button_label', __( 'Odprite rezervacijo', WF_THEME_TEXT_DOMAIN ) ) ); ?><?php echo wf_theme_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></a></div>
		<?php
		return;
	}

	$effective_id = $form_id > 0 ? $form_id : $contact_id;
	if ( 'forminator' === $mode && $effective_id > 0 && wf_theme_forminator_available() ) {
		echo '<div class="wf-booking-provider">';
		echo do_shortcode( '[forminator_form id="' . absint( $effective_id ) . '"]' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Trusted plugin shortcode output.
		echo '</div>';
		return;
	}

	?>
	<div class="wf-booking-provider">
		<p><?php esc_html_e( 'Izberite okviren termin na prikazu, nato ga potrdite prek kontakta podjetja.', WF_THEME_TEXT_DOMAIN ); ?></p>
		<div class="wf-direct-actions"><a class="wf-button wf-button-primary" href="<?php echo esc_url( wf_theme_section_url( 'kontakt' ) ); ?>"><?php esc_html_e( 'Pošljite želeni termin', WF_THEME_TEXT_DOMAIN ); ?><?php echo wf_theme_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></a></div>
		<?php if ( current_user_can( 'edit_theme_options' ) ) : ?><p class="wf-admin-hint"><?php esc_html_e( 'Skrbnik: nastavite booking način, URL, shortcode ali Forminator ID v Customizerju.', WF_THEME_TEXT_DOMAIN ); ?></p><?php endif; ?>
	</div>
	<?php
}

function wf_theme_forminator_admin_notice() {
	if ( ! current_user_can( 'edit_theme_options' ) ) { return; }
	$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
	if ( $screen && ! in_array( $screen->base, array( 'dashboard', 'themes', 'appearance_page_wf-theme-setup' ), true ) ) { return; }
	$form_ready = wf_theme_forminator_available() && wf_theme_get_int( 'wf_forminator_id' ) > 0;
	if ( $form_ready ) { return; }
	?>
	<div class="notice notice-warning is-dismissible"><p><strong><?php esc_html_e( 'Website Factory: kontaktni obrazec še ni povezan.', WF_THEME_TEXT_DOMAIN ); ?></strong> <a href="<?php echo esc_url( admin_url( 'themes.php?page=wf-theme-setup' ) ); ?>"><?php esc_html_e( 'Odpri navodila', WF_THEME_TEXT_DOMAIN ); ?></a></p></div>
	<?php
}
add_action( 'admin_notices', 'wf_theme_forminator_admin_notice' );
`.trim()}\n`;
}

export function renderSeoPhp(): string {
  return `${String.raw`<?php
/** Lightweight SEO fallback. */
if ( ! defined( 'ABSPATH' ) ) { exit; }

function wf_theme_has_seo_plugin() {
	return defined( 'WPSEO_VERSION' ) || defined( 'RANK_MATH_VERSION' ) || defined( 'AIOSEO_VERSION' ) || class_exists( 'WPSEO_Frontend' ) || class_exists( 'RankMath' ) || class_exists( 'AIOSEO\\Plugin\\AIOSEO' );
}

function wf_theme_document_title_parts( $parts ) {
	if ( is_front_page() && ! wf_theme_has_seo_plugin() ) {
		$title = trim( wf_theme_get( 'wf_seo_title' ) );
		if ( $title ) { $parts['title'] = $title; unset( $parts['site'], $parts['tagline'] ); }
	}
	return $parts;
}
add_filter( 'document_title_parts', 'wf_theme_document_title_parts' );

function wf_theme_basic_seo_output() {
	if ( ! is_front_page() || wf_theme_has_seo_plugin() ) { return; }
	$title = trim( wf_theme_get( 'wf_seo_title', wf_theme_business_name() ) );
	$description = trim( wf_theme_get( 'wf_seo_description' ) );
	$canonical = home_url( '/' );
	if ( $description ) { echo '<meta name="description" content="' . esc_attr( $description ) . '">' . "\n"; }
	echo '<link rel="canonical" href="' . esc_url( $canonical ) . '">' . "\n";
	echo '<meta property="og:type" content="website">' . "\n";
	echo '<meta property="og:title" content="' . esc_attr( $title ) . '">' . "\n";
	if ( $description ) { echo '<meta property="og:description" content="' . esc_attr( $description ) . '">' . "\n"; }
	echo '<meta property="og:url" content="' . esc_url( $canonical ) . '">' . "\n";
	$schema = array( '@context' => 'https://schema.org', '@type' => 'Organization', 'name' => wf_theme_business_name(), 'url' => $canonical );
	$email = sanitize_email( wf_theme_get( 'wf_email' ) );
	$phone = trim( wf_theme_get( 'wf_phone' ) );
	if ( $email ) { $schema['email'] = $email; }
	if ( $phone ) { $schema['telephone'] = $phone; }
	if ( wf_theme_location() ) { $schema['address'] = array( '@type' => 'PostalAddress', 'streetAddress' => wf_theme_get( 'wf_address' ), 'addressLocality' => wf_theme_get( 'wf_city' ), 'addressCountry' => wf_theme_get( 'wf_country_code', 'SI' ) ); }
	$encoded = wp_json_encode( $schema, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT );
	if ( $encoded ) { echo '<script type="application/ld+json">' . $encoded . '</script>' . "\n"; } // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped
}
add_action( 'wp_head', 'wf_theme_basic_seo_output', 2 );
`.trim()}\n`;
}

export function renderAdminPhp(): string {
  return `${String.raw`<?php
/** Appearance > Website Factory setup page. */
if ( ! defined( 'ABSPATH' ) ) { exit; }

function wf_theme_register_setup_page() {
	add_theme_page( __( 'Website Factory setup', WF_THEME_TEXT_DOMAIN ), __( 'Website Factory', WF_THEME_TEXT_DOMAIN ), 'edit_theme_options', 'wf-theme-setup', 'wf_theme_render_setup_page' );
}
add_action( 'admin_menu', 'wf_theme_register_setup_page' );

function wf_theme_render_setup_page() {
	if ( ! current_user_can( 'edit_theme_options' ) ) { return; }
	$profile_labels = array( 'expert' => 'Strokovni lead', 'appointment' => 'Rezervacija termina', 'rapid_service' => 'Hiter klic / servis', 'project_showcase' => 'Predstavitev projektov', 'local_business' => 'Lokalni obisk / ponudba' );
	$profile = wf_theme_experience();
	$form_ready = wf_theme_forminator_available() && wf_theme_get_int( 'wf_forminator_id' ) > 0;
	?>
	<div class="wrap">
		<h1><?php esc_html_e( 'Website Factory – nastavitev teme', WF_THEME_TEXT_DOMAIN ); ?></h1>
		<p><?php echo esc_html( sprintf( __( 'Aktivna predloga: %s. Vsebino in integracije uredite brez poseganja v PHP.', WF_THEME_TEXT_DOMAIN ), isset( $profile_labels[ $profile ] ) ? $profile_labels[ $profile ] : $profile ) ); ?></p>
		<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;max-width:1160px;margin-top:24px">
			<div class="card" style="max-width:none"><h2><?php esc_html_e( '1. Vsebina in dizajn', WF_THEME_TEXT_DOMAIN ); ?></h2><p><?php esc_html_e( 'Uredite besedila, barvno temo, predlogo, storitve, proces, FAQ in SEO.', WF_THEME_TEXT_DOMAIN ); ?></p><p><a class="button button-primary" href="<?php echo esc_url( admin_url( 'customize.php?autofocus[panel]=wf_theme_content_panel' ) ); ?>"><?php esc_html_e( 'Odpri Customizer', WF_THEME_TEXT_DOMAIN ); ?></a></p></div>
			<div class="card" style="max-width:none"><h2><?php esc_html_e( '2. Kontakt in rezervacije', WF_THEME_TEXT_DOMAIN ); ?></h2><p><?php echo $form_ready ? esc_html__( 'Kontaktni Forminator obrazec je povezan.', WF_THEME_TEXT_DOMAIN ) : esc_html__( 'Kontaktni obrazec še ni pripravljen.', WF_THEME_TEXT_DOMAIN ); ?></p><p><a class="button" href="<?php echo esc_url( admin_url( 'customize.php?autofocus[section]=wf_contact_section' ) ); ?>"><?php esc_html_e( 'Nastavi integracije', WF_THEME_TEXT_DOMAIN ); ?></a> <a class="button" href="<?php echo esc_url( admin_url( 'plugin-install.php?s=Forminator&tab=search&type=term' ) ); ?>"><?php esc_html_e( 'Poišči Forminator', WF_THEME_TEXT_DOMAIN ); ?></a></p></div>
			<div class="card" style="max-width:none"><h2><?php esc_html_e( '3. Pred objavo', WF_THEME_TEXT_DOMAIN ); ?></h2><ul style="list-style:disc;padding-left:20px"><li><?php esc_html_e( 'Preverite vse trditve, storitve in kontaktne podatke.', WF_THEME_TEXT_DOMAIN ); ?></li><li><?php esc_html_e( 'Oddajte pravi kontaktni in booking test.', WF_THEME_TEXT_DOMAIN ); ?></li><li><?php esc_html_e( 'Nastavite SMTP, spam zaščito in politiko zasebnosti.', WF_THEME_TEXT_DOMAIN ); ?></li><li><?php esc_html_e( 'Omogočite HTTPS, MFA, posodobitve in varnostne kopije.', WF_THEME_TEXT_DOMAIN ); ?></li></ul></div>
		</div>
	</div>
	<?php
}
`.trim()}\n`;
}

export function renderHeaderPhp(): string {
  return `${String.raw`<?php
/** Site header. */
if ( ! defined( 'ABSPATH' ) ) { exit; }
$wf_variant = wf_theme_sanitize_variant( wf_theme_get( 'wf_theme_variant', 'slate' ) );
$wf_profile = wf_theme_experience();
$wf_name = wf_theme_business_name();
?>
<!doctype html>
<html <?php language_attributes(); ?>>
<head>
	<meta charset="<?php bloginfo( 'charset' ); ?>">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<?php wp_head(); ?>
</head>
<body <?php body_class(); ?>>
<?php wp_body_open(); ?>
<a class="screen-reader-text" href="#vsebina"><?php esc_html_e( 'Preskoči na vsebino', WF_THEME_TEXT_DOMAIN ); ?></a>
<div class="wf-site wf-theme-<?php echo esc_attr( $wf_variant ); ?> wf-experience-<?php echo esc_attr( $wf_profile ); ?>" data-wf-site>
	<header class="wf-header" data-reveal data-header>
		<?php if ( has_custom_logo() ) : ?>
			<div class="wf-brand wf-logo-brand"><?php the_custom_logo(); ?><span class="wf-brand-copy"><strong><?php echo esc_html( $wf_name ); ?></strong><small><?php echo esc_html( wf_theme_get( 'wf_hero_kicker' ) ); ?></small></span></div>
		<?php else : ?>
			<a class="wf-brand" href="<?php echo esc_url( home_url( '/' ) ); ?>" rel="home" aria-label="<?php echo esc_attr( $wf_name ); ?>">
				<span class="wf-brand-mark" aria-hidden="true"><?php echo esc_html( wf_theme_logo_initial() ); ?></span>
				<span class="wf-brand-copy"><strong><?php echo esc_html( $wf_name ); ?></strong><small><?php echo esc_html( wf_theme_get( 'wf_hero_kicker' ) ); ?></small></span>
			</a>
		<?php endif; ?>
		<button class="wf-menu-toggle" type="button" aria-expanded="false" aria-controls="wf-primary-navigation" aria-label="<?php esc_attr_e( 'Odpri glavni meni', WF_THEME_TEXT_DOMAIN ); ?>" data-menu-toggle><span class="wf-menu-label"><?php esc_html_e( 'Meni', WF_THEME_TEXT_DOMAIN ); ?></span><span class="wf-menu-icon" aria-hidden="true"><i></i><i></i><i></i></span></button>
		<nav class="wf-nav" id="wf-primary-navigation" aria-label="<?php esc_attr_e( 'Glavna navigacija', WF_THEME_TEXT_DOMAIN ); ?>" data-menu>
			<div class="wf-nav-mobile-brand" aria-hidden="true"><span class="wf-brand-mark"><?php echo esc_html( wf_theme_logo_initial() ); ?></span><span><strong><?php echo esc_html( $wf_name ); ?></strong><small><?php echo esc_html( wf_theme_get( 'wf_hero_kicker' ) ); ?></small></span></div>
			<div class="wf-nav-links">
				<a href="<?php echo esc_url( wf_theme_section_url( wf_theme_services_anchor() ) ); ?>"><?php echo esc_html( wf_theme_get( 'wf_nav_services', __( 'Storitve', WF_THEME_TEXT_DOMAIN ) ) ); ?></a>
				<a href="<?php echo esc_url( wf_theme_section_url( wf_theme_experience_anchor() ) ); ?>"><?php echo esc_html( wf_theme_get( 'wf_nav_experience', __( 'Kako poteka', WF_THEME_TEXT_DOMAIN ) ) ); ?></a>
				<a href="<?php echo esc_url( wf_theme_section_url( 'o-nas' ) ); ?>"><?php echo esc_html( wf_theme_get( 'wf_nav_about', __( 'O podjetju', WF_THEME_TEXT_DOMAIN ) ) ); ?></a>
				<a class="wf-nav-cta" href="<?php echo esc_url( wf_theme_primary_href() ); ?>"><?php echo esc_html( wf_theme_get( 'wf_nav_contact', __( 'Kontakt', WF_THEME_TEXT_DOMAIN ) ) ); ?><?php echo wf_theme_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></a>
			</div>
			<p class="wf-nav-mobile-note"><?php esc_html_e( 'Vse bistvene informacije in najhitrejša pot do naslednjega koraka.', WF_THEME_TEXT_DOMAIN ); ?></p>
		</nav>
	</header>
`.trim()}\n`;
}

export function renderFooterPhp(): string {
  return `${String.raw`<?php
/** Site footer. */
if ( ! defined( 'ABSPATH' ) ) { exit; }
$wf_location = wf_theme_location();
$wf_phone_href = wf_theme_phone_href();
?>
	<footer class="wf-footer">
		<div class="wf-container">
			<div class="wf-footer-top">
				<a class="wf-brand" href="<?php echo esc_url( home_url( '/' ) ); ?>"><span class="wf-brand-mark"><?php echo esc_html( wf_theme_logo_initial() ); ?></span><span class="wf-brand-copy"><strong><?php echo esc_html( wf_theme_business_name() ); ?></strong><small><?php echo esc_html( wf_theme_get( 'wf_experience_label' ) ); ?></small></span></a>
				<p><?php esc_html_e( 'Jasna spletna predstavitev, prilagojena načinu, kako stranke dejansko vzpostavijo stik.', WF_THEME_TEXT_DOMAIN ); ?></p>
				<nav aria-label="<?php esc_attr_e( 'Navigacija v nogi', WF_THEME_TEXT_DOMAIN ); ?>"><a href="<?php echo esc_url( wf_theme_section_url( wf_theme_services_anchor() ) ); ?>"><?php echo esc_html( wf_theme_get( 'wf_nav_services' ) ); ?></a><a href="<?php echo esc_url( wf_theme_section_url( 'o-nas' ) ); ?>"><?php echo esc_html( wf_theme_get( 'wf_nav_about' ) ); ?></a><a href="<?php echo esc_url( wf_theme_section_url( 'kontakt' ) ); ?>"><?php echo esc_html( wf_theme_get( 'wf_nav_contact' ) ); ?></a></nav>
			</div>
			<div class="wf-footer-bottom"><span>© <?php echo esc_html( gmdate( 'Y' ) ); ?> <?php echo esc_html( wf_theme_get( 'wf_footer_note', wf_theme_business_name() ) ); ?></span><span><?php echo esc_html( $wf_location ? $wf_location : get_bloginfo( 'name' ) ); ?></span></div>
		</div>
	</footer>
	<?php if ( $wf_phone_href ) : ?><a class="wf-mobile-call" href="<?php echo esc_url( $wf_phone_href ); ?>"><?php echo wf_theme_icon( 'call' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span><?php esc_html_e( 'Pokličite', WF_THEME_TEXT_DOMAIN ); ?></span></a><?php else : ?><a class="wf-mobile-call" href="<?php echo esc_url( wf_theme_section_url( 'kontakt' ) ); ?>"><?php echo wf_theme_icon( 'mail' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span><?php esc_html_e( 'Kontakt', WF_THEME_TEXT_DOMAIN ); ?></span></a><?php endif; ?>
</div>
<?php wp_footer(); ?>
</body>
</html>
`.trim()}\n`;
}

export function renderFrontPagePhp(): string {
  return `${String.raw`<?php
/** Conversion-focused front page. */
if ( ! defined( 'ABSPATH' ) ) { exit; }
get_header();
$wf_profile = wf_theme_experience();
$wf_services = wf_theme_content_items( 'wf_service', 6 );
$wf_benefits = wf_theme_content_items( 'wf_benefit', 6 );
$wf_faqs = wf_theme_content_items( 'wf_faq', 6, 'question', 'answer' );
$wf_process = wf_theme_content_items( 'wf_process', 3 );
$wf_location = wf_theme_location();
$wf_phone_href = wf_theme_phone_href();
$wf_email_href = wf_theme_email_href();
$wf_name = wf_theme_business_name();
$wf_service_icons = array( 'spark', 'document', 'tools', 'check', 'calendar', 'spark' );
$wf_featured_service_index = count( $wf_services ) >= 3 ? 2 : 0;
?>
<main id="vsebina">
	<section class="wf-hero wf-section" id="vrh">
		<div class="wf-container wf-hero-grid">
			<div class="wf-hero-copy">
				<p class="wf-eyebrow" data-reveal><?php echo esc_html( wf_theme_get( 'wf_hero_eyebrow' ) ); ?></p>
				<h1 data-reveal style="--wf-delay:70ms"><?php echo esc_html( wf_theme_get( 'wf_hero_headline' ) ); ?></h1>
				<p class="wf-hero-lead" data-reveal style="--wf-delay:140ms"><?php echo esc_html( wf_theme_get( 'wf_hero_subheadline' ) ); ?></p>
				<div class="wf-actions" data-reveal style="--wf-delay:210ms"><a class="wf-button wf-button-primary" href="<?php echo esc_url( wf_theme_primary_href() ); ?>"><?php echo esc_html( wf_theme_get( 'wf_hero_primary_cta' ) ); ?><?php echo wf_theme_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></a><a class="wf-text-link" href="<?php echo esc_url( wf_theme_section_url( wf_theme_services_anchor() ) ); ?>"><?php echo esc_html( wf_theme_get( 'wf_hero_secondary_cta' ) ); ?><span aria-hidden="true">↓</span></a></div>
				<?php if ( $wf_benefits ) : ?><ul class="wf-trust-list" data-reveal style="--wf-delay:280ms"><?php foreach ( array_slice( $wf_benefits, 0, 3 ) as $wf_benefit ) : ?><li><?php echo wf_theme_icon( 'check' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><?php echo esc_html( $wf_benefit['title'] ); ?></li><?php endforeach; ?></ul><?php endif; ?>
			</div>
			<div data-reveal style="--wf-delay:150ms">
				<div class="wf-visual wf-visual-<?php echo esc_attr( str_replace( '_service', '', $wf_profile ) ); ?>" data-parallax>
					<?php if ( 'appointment' === $wf_profile ) : ?>
						<div class="wf-soft-blob"></div><article class="wf-appointment-card"><div class="wf-card-topline"><span><?php esc_html_e( 'Izbira termina', WF_THEME_TEXT_DOMAIN ); ?></span><b><i></i><?php esc_html_e( 'po potrditvi', WF_THEME_TEXT_DOMAIN ); ?></b></div><div class="wf-calendar-head"><strong><?php esc_html_e( 'Naslednji termini', WF_THEME_TEXT_DOMAIN ); ?></strong><?php echo wf_theme_icon( 'calendar' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div><div class="wf-calendar-row"><span>PON<small>09</small></span><span class="is-active">TOR<small>10</small></span><span>SRE<small>11</small></span><span>ČET<small>12</small></span></div><div class="wf-slot-preview"><span>09:00</span><span class="is-active">11:30</span><span>15:00</span></div></article>
					<?php elseif ( 'rapid_service' === $wf_profile ) : ?>
						<div class="wf-radar"><i></i><i></i><i></i><span></span></div><article class="wf-rapid-card"><span class="wf-rapid-icon"><?php echo wf_theme_icon( 'call' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span><small><?php esc_html_e( 'Hiter kontakt', WF_THEME_TEXT_DOMAIN ); ?></small><strong><?php echo $wf_phone_href ? esc_html__( 'Kliknite in pokličite', WF_THEME_TEXT_DOMAIN ) : esc_html__( 'Pošljite opis težave', WF_THEME_TEXT_DOMAIN ); ?></strong><p><?php esc_html_e( 'lokacija · opis · želeni termin', WF_THEME_TEXT_DOMAIN ); ?></p></article>
					<?php elseif ( 'project_showcase' === $wf_profile ) : ?>
						<?php foreach ( array_slice( $wf_services, 0, 4 ) as $wf_index => $wf_service ) : ?><article class="wf-showcase-tile wf-showcase-<?php echo esc_attr( (string) ( $wf_index + 1 ) ); ?>"><span><?php echo esc_html( str_pad( (string) ( $wf_index + 1 ), 2, '0', STR_PAD_LEFT ) ); ?></span><strong><?php echo esc_html( $wf_service['title'] ); ?></strong></article><?php endforeach; ?><div class="wf-showcase-stamp"><?php echo wf_theme_icon( 'spark' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span><?php esc_html_e( 'projekt po meri', WF_THEME_TEXT_DOMAIN ); ?></span></div>
					<?php elseif ( 'local_business' === $wf_profile ) : ?>
						<div class="wf-local-map"><i></i><i></i><i></i><span><?php echo wf_theme_icon( 'location' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span></div><article class="wf-local-card"><small><?php esc_html_e( 'Lokacija', WF_THEME_TEXT_DOMAIN ); ?></small><strong><?php echo esc_html( $wf_location ? $wf_location : __( 'Slovenija', WF_THEME_TEXT_DOMAIN ) ); ?></strong><p><?php esc_html_e( 'Pred obiskom preverite ponudbo in razpoložljivost.', WF_THEME_TEXT_DOMAIN ); ?></p></article>
					<?php else : ?>
						<div class="wf-orbit wf-orbit-one"></div><div class="wf-orbit wf-orbit-two"></div><article class="wf-float-card wf-float-main"><div class="wf-card-topline"><span><?php esc_html_e( 'Pregled sodelovanja', WF_THEME_TEXT_DOMAIN ); ?></span><b><i></i><?php esc_html_e( 'pripravljeno', WF_THEME_TEXT_DOMAIN ); ?></b></div><strong class="wf-metric">01</strong><p><?php esc_html_e( 'jasen prvi korak', WF_THEME_TEXT_DOMAIN ); ?></p><div class="wf-mini-bars"><i></i><i></i><i></i><i></i><i></i></div></article><article class="wf-float-card wf-float-small wf-float-a"><?php echo wf_theme_icon( 'document' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span><strong><?php esc_html_e( 'Strukturirano', WF_THEME_TEXT_DOMAIN ); ?></strong><small><?php esc_html_e( 'vse bistveno na enem mestu', WF_THEME_TEXT_DOMAIN ); ?></small></span></article><article class="wf-float-card wf-float-small wf-float-b"><?php echo wf_theme_icon( 'location' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span><strong><?php echo esc_html( $wf_location ? $wf_location : __( 'Slovenija', WF_THEME_TEXT_DOMAIN ) ); ?></strong><small><?php esc_html_e( 'lokalno in dostopno', WF_THEME_TEXT_DOMAIN ); ?></small></span></article>
					<?php endif; ?>
				</div>
			</div>
		</div>
		<a class="wf-scroll-cue" href="<?php echo esc_url( wf_theme_section_url( wf_theme_services_anchor() ) ); ?>" aria-label="<?php esc_attr_e( 'Pomakni se do storitev', WF_THEME_TEXT_DOMAIN ); ?>"><span></span></a>
	</section>

	<section class="wf-section wf-services" id="<?php echo esc_attr( wf_theme_services_anchor() ); ?>">
		<div class="wf-container"><div class="wf-section-heading" data-reveal><div><p class="wf-eyebrow"><?php echo esc_html( wf_theme_get( 'wf_services_eyebrow' ) ); ?></p><h2><?php echo esc_html( wf_theme_get( 'wf_services_title' ) ); ?></h2></div><p><?php echo esc_html( wf_theme_get( 'wf_services_intro' ) ); ?></p></div>
			<div class="wf-services-grid" data-count="<?php echo esc_attr( (string) count( $wf_services ) ); ?>"><?php foreach ( $wf_services as $wf_index => $wf_service ) : ?><article class="wf-service-card<?php echo $wf_featured_service_index === $wf_index ? ' is-featured' : ''; ?>" data-reveal data-service-card style="--wf-delay:<?php echo esc_attr( (string) ( ( $wf_index % 3 ) * 70 ) ); ?>ms"><span class="wf-service-no"><?php echo esc_html( str_pad( (string) ( $wf_index + 1 ), 2, '0', STR_PAD_LEFT ) ); ?></span><span class="wf-service-icon"><?php echo wf_theme_icon( isset( $wf_service_icons[ $wf_index ] ) ? $wf_service_icons[ $wf_index ] : 'spark' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span><h3><?php echo esc_html( $wf_service['title'] ); ?></h3><p><?php echo esc_html( $wf_service['text'] ); ?></p><a href="<?php echo esc_url( wf_theme_primary_href() ); ?>"><?php esc_html_e( 'Preverite možnosti', WF_THEME_TEXT_DOMAIN ); ?><?php echo wf_theme_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></a></article><?php endforeach; ?></div>
		</div>
	</section>

	<?php if ( 'appointment' === $wf_profile ) : ?>
	<section class="wf-section wf-booking" id="termin"><div class="wf-container wf-booking-shell"><div class="wf-booking-copy" data-reveal><p class="wf-eyebrow"><?php echo esc_html( wf_theme_get( 'wf_experience_eyebrow' ) ); ?></p><h2><?php echo esc_html( wf_theme_get( 'wf_experience_title' ) ); ?></h2><p><?php echo esc_html( wf_theme_get( 'wf_experience_text' ) ); ?></p><div class="wf-booking-selection"><?php echo wf_theme_icon( 'calendar' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span><small><?php esc_html_e( 'Izbrani termin', WF_THEME_TEXT_DOMAIN ); ?></small><strong data-booking-selection><?php esc_html_e( 'Izberite možnost na koledarju', WF_THEME_TEXT_DOMAIN ); ?></strong></span></div><?php wf_theme_render_booking(); ?></div><div class="wf-calendar-panel" data-reveal style="--wf-delay:100ms"><div class="wf-calendar-head"><div><small><?php esc_html_e( 'Primer razpoložljivosti', WF_THEME_TEXT_DOMAIN ); ?></small><strong><?php esc_html_e( 'Naslednji delovni teden', WF_THEME_TEXT_DOMAIN ); ?></strong></div><?php echo wf_theme_icon( 'calendar' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></div><div class="wf-calendar-days"><span><small>PON</small><strong>09</strong></span><span class="is-active"><small>TOR</small><strong>10</strong></span><span><small>SRE</small><strong>11</strong></span><span><small>ČET</small><strong>12</strong></span><span><small>PET</small><strong>13</strong></span></div><div class="wf-calendar-slots"><?php foreach ( array( '09:00', '10:30', '11:30', '14:00', '15:30', '17:00' ) as $wf_slot ) : ?><button type="button" data-booking-slot="<?php echo esc_attr( $wf_slot ); ?>" aria-pressed="false"><?php echo esc_html( $wf_slot ); ?></button><?php endforeach; ?></div><p><?php esc_html_e( 'Prikaz je informativen. Končni termin potrdi izvajalec ali povezani booking sistem.', WF_THEME_TEXT_DOMAIN ); ?></p></div></div></section>
	<?php elseif ( 'rapid_service' === $wf_profile ) : ?>
	<section class="wf-rapid-band" id="hiter-stik"><div class="wf-container" data-reveal><div><small><?php echo esc_html( wf_theme_get( 'wf_experience_eyebrow' ) ); ?></small><h2><?php echo esc_html( wf_theme_get( 'wf_experience_title' ) ); ?></h2></div><a class="wf-button wf-button-light" href="<?php echo esc_url( $wf_phone_href ? $wf_phone_href : wf_theme_section_url( 'kontakt' ) ); ?>"><?php echo wf_theme_icon( $wf_phone_href ? 'call' : 'mail' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><?php echo esc_html( $wf_phone_href ? wf_theme_get( 'wf_phone' ) : wf_theme_get( 'wf_cta_label' ) ); ?></a></div></section>
	<section class="wf-section wf-process" id="proces"><div class="wf-container"><div class="wf-process-grid"><?php foreach ( $wf_process as $wf_index => $wf_step ) : ?><article data-reveal style="--wf-delay:<?php echo esc_attr( (string) ( $wf_index * 90 ) ); ?>ms"><span>0<?php echo esc_html( (string) ( $wf_index + 1 ) ); ?></span><h3><?php echo esc_html( $wf_step['title'] ); ?></h3><p><?php echo esc_html( $wf_step['text'] ); ?></p></article><?php endforeach; ?></div></div></section>
	<section class="wf-service-area" id="obmocje"><div class="wf-container" data-reveal><?php echo wf_theme_icon( 'location' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><div><small><?php esc_html_e( 'Območje izvedbe', WF_THEME_TEXT_DOMAIN ); ?></small><strong><?php echo esc_html( $wf_location ? $wf_location : __( 'Lokacijo izvedbe potrdite ob stiku', WF_THEME_TEXT_DOMAIN ) ); ?></strong></div><p><?php esc_html_e( 'Obseg, prihod in morebitni stroški poti se vedno potrdijo neposredno z izvajalcem.', WF_THEME_TEXT_DOMAIN ); ?></p></div></section>
	<?php elseif ( 'project_showcase' === $wf_profile ) : ?>
	<section class="wf-section wf-showcase" id="izvedbe"><div class="wf-container"><div class="wf-section-heading" data-reveal><div><p class="wf-eyebrow"><?php echo esc_html( wf_theme_get( 'wf_experience_eyebrow' ) ); ?></p><h2><?php echo esc_html( wf_theme_get( 'wf_experience_title' ) ); ?></h2></div><p><?php echo esc_html( wf_theme_get( 'wf_experience_text' ) ); ?></p></div><div class="wf-showcase-grid"><?php foreach ( array_slice( $wf_services, 0, 4 ) as $wf_index => $wf_service ) : ?><article class="wf-project-card wf-project-<?php echo esc_attr( (string) ( $wf_index + 1 ) ); ?>" data-reveal style="--wf-delay:<?php echo esc_attr( (string) ( $wf_index * 70 ) ); ?>ms"><span>0<?php echo esc_html( (string) ( $wf_index + 1 ) ); ?></span><div><small><?php esc_html_e( 'Možnost izvedbe', WF_THEME_TEXT_DOMAIN ); ?></small><h3><?php echo esc_html( $wf_service['title'] ); ?></h3><p><?php echo esc_html( $wf_service['text'] ); ?></p></div></article><?php endforeach; ?></div><div class="wf-project-note" id="projekt" data-reveal><?php echo wf_theme_icon( 'document' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><div><strong><?php esc_html_e( 'Za natančnejšo oceno pripravite', WF_THEME_TEXT_DOMAIN ); ?></strong><p><?php esc_html_e( 'kratek opis, lokacijo, okvirne mere in fotografije trenutnega stanja.', WF_THEME_TEXT_DOMAIN ); ?></p></div><a href="<?php echo esc_url( wf_theme_section_url( 'kontakt' ) ); ?>"><?php esc_html_e( 'Pošljite projekt', WF_THEME_TEXT_DOMAIN ); ?><?php echo wf_theme_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></a></div></div></section>
	<?php elseif ( 'local_business' === $wf_profile ) : ?>
	<section class="wf-section wf-visit" id="obisk"><div class="wf-container wf-visit-grid"><div class="wf-visit-card" data-reveal><span class="wf-visit-icon"><?php echo wf_theme_icon( 'location' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span><p class="wf-eyebrow"><?php echo esc_html( wf_theme_get( 'wf_experience_eyebrow' ) ); ?></p><h2><?php echo esc_html( $wf_location ? $wf_location : wf_theme_get( 'wf_experience_title' ) ); ?></h2><p><?php echo esc_html( wf_theme_get( 'wf_experience_text' ) ); ?></p><div class="wf-contact-pills"><?php if ( $wf_phone_href ) : ?><a href="<?php echo esc_url( $wf_phone_href ); ?>"><?php echo wf_theme_icon( 'call' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><?php echo esc_html( wf_theme_get( 'wf_phone' ) ); ?></a><?php endif; ?><?php if ( $wf_email_href ) : ?><a href="<?php echo esc_url( $wf_email_href ); ?>"><?php echo wf_theme_icon( 'mail' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><?php echo esc_html( wf_theme_get( 'wf_email' ) ); ?></a><?php endif; ?></div></div><div class="wf-local-offer" data-reveal style="--wf-delay:100ms"><p class="wf-eyebrow"><?php esc_html_e( 'Pred odhodom', WF_THEME_TEXT_DOMAIN ); ?></p><?php foreach ( $wf_process as $wf_index => $wf_step ) : ?><div><span>0<?php echo esc_html( (string) ( $wf_index + 1 ) ); ?></span><strong><?php echo esc_html( $wf_step['title'] ); ?></strong></div><?php endforeach; ?><a class="wf-button wf-button-primary" href="<?php echo esc_url( wf_theme_section_url( 'kontakt' ) ); ?>"><?php esc_html_e( 'Vzpostavite stik', WF_THEME_TEXT_DOMAIN ); ?><?php echo wf_theme_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></a></div></div></section>
	<?php else : ?>
	<section class="wf-section wf-process" id="proces"><div class="wf-container"><div class="wf-section-heading" data-reveal><div><p class="wf-eyebrow"><?php echo esc_html( wf_theme_get( 'wf_experience_eyebrow' ) ); ?></p><h2><?php echo esc_html( wf_theme_get( 'wf_experience_title' ) ); ?></h2></div><p><?php echo esc_html( wf_theme_get( 'wf_experience_text' ) ); ?></p></div><div class="wf-process-grid"><?php foreach ( $wf_process as $wf_index => $wf_step ) : ?><article data-reveal style="--wf-delay:<?php echo esc_attr( (string) ( $wf_index * 90 ) ); ?>ms"><span>0<?php echo esc_html( (string) ( $wf_index + 1 ) ); ?></span><h3><?php echo esc_html( $wf_step['title'] ); ?></h3><p><?php echo esc_html( $wf_step['text'] ); ?></p></article><?php endforeach; ?></div></div></section>
	<?php endif; ?>

	<section class="wf-section wf-about" id="o-nas"><div class="wf-container wf-about-grid"><div class="wf-about-art" data-reveal><div class="wf-about-monogram"><?php echo esc_html( wf_theme_logo_initial() ); ?></div><div class="wf-about-card"><?php echo wf_theme_icon( 'spark' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span><small><?php esc_html_e( 'Osnova predstavitve', WF_THEME_TEXT_DOMAIN ); ?></small><strong><?php esc_html_e( 'potrjeni podatki in vsebina', WF_THEME_TEXT_DOMAIN ); ?></strong></span></div></div><div class="wf-about-copy" data-reveal style="--wf-delay:100ms"><p class="wf-eyebrow"><?php echo esc_html( wf_theme_get( 'wf_about_eyebrow' ) ); ?></p><h2><?php echo esc_html( wf_theme_get( 'wf_about_title' ) ); ?></h2><?php for ( $wf_index = 1; $wf_index <= 3; $wf_index++ ) : $wf_paragraph = trim( wf_theme_get( 'wf_about_paragraph_' . $wf_index ) ); if ( $wf_paragraph ) : ?><p><?php echo esc_html( $wf_paragraph ); ?></p><?php endif; endfor; ?><?php if ( $wf_benefits ) : ?><ul><?php foreach ( array_slice( $wf_benefits, 0, 3 ) as $wf_benefit ) : ?><li><?php echo wf_theme_icon( 'check' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?><span><strong><?php echo esc_html( $wf_benefit['title'] ); ?></strong><small><?php echo esc_html( $wf_benefit['text'] ); ?></small></span></li><?php endforeach; ?></ul><?php endif; ?></div></div></section>

	<section class="wf-section wf-faq" id="pogosta-vprasanja"><div class="wf-container wf-faq-grid"><div data-reveal><p class="wf-eyebrow"><?php echo esc_html( wf_theme_get( 'wf_faq_eyebrow' ) ); ?></p><h2><?php echo esc_html( wf_theme_get( 'wf_faq_title' ) ); ?></h2><p><?php esc_html_e( 'Odgovore pred objavo prilagodite dejanskemu načinu dela podjetja.', WF_THEME_TEXT_DOMAIN ); ?></p></div><div class="wf-faq-list" data-reveal style="--wf-delay:100ms"><?php foreach ( $wf_faqs as $wf_index => $wf_faq ) : ?><details <?php echo 0 === $wf_index ? 'open' : ''; ?>><summary><?php echo esc_html( $wf_faq['title'] ); ?><span>+</span></summary><p><?php echo esc_html( $wf_faq['text'] ); ?></p></details><?php endforeach; ?></div></div></section>

	<section class="wf-contact" id="kontakt"><div class="wf-container wf-contact-grid"><div class="wf-contact-copy" data-reveal><p class="wf-eyebrow"><?php echo esc_html( wf_theme_get( 'wf_contact_eyebrow' ) ); ?></p><h2><?php echo esc_html( wf_theme_get( 'wf_cta_headline' ) ); ?></h2><p><?php echo esc_html( wf_theme_get( 'wf_cta_text' ) ); ?></p><div class="wf-contact-details"><?php if ( $wf_phone_href ) : ?><a href="<?php echo esc_url( $wf_phone_href ); ?>"><small><?php esc_html_e( 'Telefon', WF_THEME_TEXT_DOMAIN ); ?></small><strong><?php echo esc_html( wf_theme_get( 'wf_phone' ) ); ?></strong></a><?php endif; ?><?php if ( $wf_email_href ) : ?><a href="<?php echo esc_url( $wf_email_href ); ?>"><small><?php esc_html_e( 'E-pošta', WF_THEME_TEXT_DOMAIN ); ?></small><strong><?php echo esc_html( wf_theme_get( 'wf_email' ) ); ?></strong></a><?php endif; ?><?php if ( $wf_location ) : ?><span><small><?php esc_html_e( 'Lokacija', WF_THEME_TEXT_DOMAIN ); ?></small><strong><?php echo esc_html( $wf_location ); ?></strong></span><?php endif; ?></div></div><div class="wf-form-card" data-reveal style="--wf-delay:100ms"><div class="wf-form-heading"><span><?php echo wf_theme_icon( 'appointment' === $wf_profile ? 'calendar' : 'mail' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></span><div><small><?php esc_html_e( 'Kontaktni obrazec', WF_THEME_TEXT_DOMAIN ); ?></small><h3><?php echo esc_html( wf_theme_get( 'wf_form_title' ) ); ?></h3></div></div><?php wf_theme_render_contact_form(); ?></div></div></section>
</main>
<?php get_footer(); ?>
`.trim()}\n`;
}

export function renderIndexPhp(): string {
  return `${String.raw`<?php
/** Default posts template. */
if ( ! defined( 'ABSPATH' ) ) { exit; }
get_header();
?>
<main id="vsebina" class="wf-content-page"><div class="wf-content-card">
	<?php if ( have_posts() ) : while ( have_posts() ) : the_post(); ?><article <?php post_class(); ?>><h1><a href="<?php the_permalink(); ?>"><?php the_title(); ?></a></h1><div class="entry-content"><?php the_excerpt(); ?></div></article><?php endwhile; the_posts_pagination(); else : ?><div class="wf-empty-state"><?php esc_html_e( 'Vsebine ni bilo mogoče najti.', WF_THEME_TEXT_DOMAIN ); ?></div><?php endif; ?>
</div></main>
<?php get_footer(); ?>
`.trim()}\n`;
}

export function renderPagePhp(): string {
  return `${String.raw`<?php
/** Standard page template. */
if ( ! defined( 'ABSPATH' ) ) { exit; }
get_header();
?>
<main id="vsebina" class="wf-content-page"><?php while ( have_posts() ) : the_post(); ?><article <?php post_class( 'wf-content-card' ); ?>><h1><?php the_title(); ?></h1><div class="entry-content"><?php the_content(); ?></div></article><?php if ( comments_open() || get_comments_number() ) { comments_template(); } endwhile; ?></main>
<?php get_footer(); ?>
`.trim()}\n`;
}

export function render404Php(): string {
  return `${String.raw`<?php
/** 404 template. */
if ( ! defined( 'ABSPATH' ) ) { exit; }
get_header();
?>
<main id="vsebina" class="wf-content-page"><section class="wf-content-card"><p class="wf-eyebrow">404</p><h1><?php esc_html_e( 'Strani ni bilo mogoče najti.', WF_THEME_TEXT_DOMAIN ); ?></h1><p class="entry-content"><?php esc_html_e( 'Povezava je morda zastarela. Vrnite se na domačo stran.', WF_THEME_TEXT_DOMAIN ); ?></p><a class="wf-button wf-button-primary" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Na domačo stran', WF_THEME_TEXT_DOMAIN ); ?><?php echo wf_theme_icon( 'arrow' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?></a></section></main>
<?php get_footer(); ?>
`.trim()}\n`;
}

export function renderCommentsPhp(): string {
  return `${String.raw`<?php
/** Comments template. */
if ( post_password_required() ) { return; }
?>
<section class="wf-comments" id="comments"><?php if ( have_comments() ) : ?><h2><?php comments_number( __( 'Brez komentarjev', WF_THEME_TEXT_DOMAIN ), __( 'En komentar', WF_THEME_TEXT_DOMAIN ), __( '% komentarjev', WF_THEME_TEXT_DOMAIN ) ); ?></h2><ol><?php wp_list_comments( array( 'style' => 'ol', 'short_ping' => true ) ); ?></ol><?php the_comments_pagination(); endif; ?><?php comment_form(); ?></section>
`.trim()}\n`;
}
