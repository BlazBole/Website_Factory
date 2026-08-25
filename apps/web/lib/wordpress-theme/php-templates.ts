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

define( 'WF_THEME_VERSION', '1.0.0' );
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
 * Generated defaults from Website Factory.
 *
 * This file is intentionally machine generated. User edits are stored by
 * WordPress as theme mods and override these defaults. Re-exporting the same
 * theme slug can therefore update untouched defaults without overwriting
 * changes made in the Customizer.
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
 * Content helpers.
 *
 * @package Website_Factory_Client_Theme
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Return generated defaults.
 *
 * @return array<string, mixed>
 */
function wf_theme_defaults() {
	static $defaults = null;

	if ( null === $defaults ) {
		$loaded   = require WF_THEME_DIR . '/inc/site-config.php';
		$defaults = is_array( $loaded ) ? $loaded : array();
	}

	return $defaults;
}

/**
 * Return one generated default.
 *
 * @param string $key Setting key.
 * @param mixed  $fallback Fallback value.
 * @return mixed
 */
function wf_theme_default( $key, $fallback = '' ) {
	$defaults = wf_theme_defaults();
	return array_key_exists( $key, $defaults ) ? $defaults[ $key ] : $fallback;
}

/**
 * Return a string theme value.
 *
 * @param string $key Setting key.
 * @param string $fallback Fallback value.
 * @return string
 */
function wf_theme_get( $key, $fallback = '' ) {
	$value = get_theme_mod( $key, wf_theme_default( $key, $fallback ) );

	if ( is_string( $value ) || is_numeric( $value ) ) {
		return (string) $value;
	}

	return $fallback;
}

/**
 * Return an integer theme value.
 *
 * @param string $key Setting key.
 * @param int    $fallback Fallback value.
 * @return int
 */
function wf_theme_get_int( $key, $fallback = 0 ) {
	return absint( get_theme_mod( $key, wf_theme_default( $key, $fallback ) ) );
}

/**
 * Return a front-page section URL from any template.
 *
 * @param string $section Section ID without hash.
 * @return string
 */
function wf_theme_section_url( $section ) {
	$section = sanitize_title( $section );
	return is_front_page() ? '#' . $section : home_url( '/#' . $section );
}

/**
 * Return the display name.
 *
 * @return string
 */
function wf_theme_business_name() {
	$name = trim( wf_theme_get( 'wf_business_name', get_bloginfo( 'name' ) ) );
	return '' !== $name ? $name : get_bloginfo( 'name' );
}

/**
 * Return a tel URL or an empty string.
 *
 * @return string
 */
function wf_theme_phone_href() {
	$phone = wf_theme_get( 'wf_phone' );
	$phone = preg_replace( '/[^+0-9]/', '', $phone );
	return $phone ? 'tel:' . $phone : '';
}

/**
 * Return a mailto URL or an empty string.
 *
 * @return string
 */
function wf_theme_email_href() {
	$email = sanitize_email( wf_theme_get( 'wf_email' ) );
	return $email ? 'mailto:' . $email : '';
}

/**
 * Build a location label.
 *
 * @return string
 */
function wf_theme_location() {
	$address = trim( wf_theme_get( 'wf_address' ) );
	$city    = trim( wf_theme_get( 'wf_city' ) );
	$parts   = array_filter( array( $address, $city ) );
	return implode( ', ', $parts );
}

/**
 * Return a non-empty list of titled content items.
 *
 * @param string $prefix Prefix such as wf_service.
 * @param int    $maximum Maximum item count.
 * @param string $title_suffix Title key suffix.
 * @param string $text_suffix Text key suffix.
 * @return array<int, array{title:string,text:string}>
 */
function wf_theme_content_items( $prefix, $maximum, $title_suffix = 'title', $text_suffix = 'text' ) {
	$items = array();

	for ( $index = 1; $index <= $maximum; $index++ ) {
		$title = trim( wf_theme_get( $prefix . '_' . $index . '_' . $title_suffix ) );
		$text  = trim( wf_theme_get( $prefix . '_' . $index . '_' . $text_suffix ) );

		if ( '' === $title && '' === $text ) {
			continue;
		}

		$items[] = array(
			'title' => $title,
			'text'  => $text,
		);
	}

	return $items;
}

/**
 * Return the first character used by the fallback logo.
 *
 * @return string
 */
function wf_theme_logo_initial() {
	$name = wf_theme_business_name();
	return function_exists( 'mb_substr' ) ? mb_strtoupper( mb_substr( $name, 0, 1 ) ) : strtoupper( substr( $name, 0, 1 ) );
}`.trim()}\n`;
}

export function renderSetupPhp(): string {
  return `${String.raw`<?php
/**
 * Theme setup and assets.
 *
 * @package Website_Factory_Client_Theme
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Register theme features.
 */
function wf_theme_setup() {
	load_theme_textdomain( WF_THEME_TEXT_DOMAIN, WF_THEME_DIR . '/languages' );

	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'automatic-feed-links' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'align-wide' );
	add_theme_support(
		'custom-logo',
		array(
			'height'      => 120,
			'width'       => 420,
			'flex-height' => true,
			'flex-width'  => true,
		)
	);
	add_theme_support(
		'html5',
		array(
			'search-form',
			'comment-form',
			'comment-list',
			'gallery',
			'caption',
			'style',
			'script',
		)
	);
}
add_action( 'after_setup_theme', 'wf_theme_setup' );

/**
 * Load public assets with file modification cache busting.
 */
function wf_theme_enqueue_assets() {
	$style_path = WF_THEME_DIR . '/style.css';
	$script_path = WF_THEME_DIR . '/assets/js/site.js';

	wp_enqueue_style(
		'wf-theme-style',
		get_stylesheet_uri(),
		array(),
		file_exists( $style_path ) ? (string) filemtime( $style_path ) : WF_THEME_VERSION
	);

	wp_enqueue_script(
		'wf-theme-site',
		WF_THEME_URI . '/assets/js/site.js',
		array(),
		file_exists( $script_path ) ? (string) filemtime( $script_path ) : WF_THEME_VERSION,
		true
	);
}
add_action( 'wp_enqueue_scripts', 'wf_theme_enqueue_assets' );

/**
 * Add a body class with the selected palette.
 *
 * @param string[] $classes Existing classes.
 * @return string[]
 */
function wf_theme_body_classes( $classes ) {
	$classes[] = 'wf-client-theme';
	$classes[] = 'wf-palette-' . sanitize_html_class( wf_theme_get( 'wf_theme_variant', 'slate' ) );
	return $classes;
}
add_filter( 'body_class', 'wf_theme_body_classes' );`.trim()}\n`;
}

export function renderCustomizerPhp(): string {
  return `${String.raw`<?php
/**
 * Customizer settings for client-editable content.
 *
 * @package Website_Factory_Client_Theme
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Sanitize the palette selector.
 *
 * @param string $value Submitted value.
 * @return string
 */
function wf_theme_sanitize_variant( $value ) {
	$allowed = array( 'slate', 'warm', 'emerald' );
	return in_array( $value, $allowed, true ) ? $value : 'slate';
}

/**
 * Build the Customizer schema.
 *
 * @return array<string, array<string, mixed>>
 */
function wf_theme_customizer_schema() {
	$schema = array(
		'wf_brand_section' => array(
			'title'       => __( 'Podjetje in kontakt', WF_THEME_TEXT_DOMAIN ),
			'description' => __( 'Osnovni podatki, logotip in barvna različica.', WF_THEME_TEXT_DOMAIN ),
			'fields'      => array(
				array( 'id' => 'wf_business_name', 'label' => __( 'Prikazno ime podjetja', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_legal_name', 'label' => __( 'Polno pravno ime', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_phone', 'label' => __( 'Telefon', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_email', 'label' => __( 'E-pošta', WF_THEME_TEXT_DOMAIN ), 'type' => 'email', 'sanitize' => 'sanitize_email' ),
				array( 'id' => 'wf_website_url', 'label' => __( 'Spletni naslov', WF_THEME_TEXT_DOMAIN ), 'type' => 'url', 'sanitize' => 'esc_url_raw' ),
				array( 'id' => 'wf_address', 'label' => __( 'Naslov', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_city', 'label' => __( 'Poštna številka in kraj', WF_THEME_TEXT_DOMAIN ) ),
				array(
					'id'       => 'wf_theme_variant',
					'label'    => __( 'Barvna različica', WF_THEME_TEXT_DOMAIN ),
					'type'     => 'select',
					'sanitize' => 'wf_theme_sanitize_variant',
					'choices'  => array(
						'slate'   => __( 'Poslovna modra', WF_THEME_TEXT_DOMAIN ),
						'warm'    => __( 'Topla', WF_THEME_TEXT_DOMAIN ),
						'emerald' => __( 'Smaragdna', WF_THEME_TEXT_DOMAIN ),
					),
				),
			),
		),
		'wf_navigation_section' => array(
			'title'  => __( 'Navigacija', WF_THEME_TEXT_DOMAIN ),
			'fields' => array(
				array( 'id' => 'wf_nav_services', 'label' => __( 'Povezava: storitve', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_nav_about', 'label' => __( 'Povezava: o podjetju', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_nav_faq', 'label' => __( 'Povezava: vprašanja', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_nav_contact', 'label' => __( 'Kontaktni gumb', WF_THEME_TEXT_DOMAIN ) ),
			),
		),
		'wf_hero_section' => array(
			'title'  => __( 'Uvodna sekcija', WF_THEME_TEXT_DOMAIN ),
			'fields' => array(
				array( 'id' => 'wf_hero_eyebrow', 'label' => __( 'Nadnaslov', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_hero_headline', 'label' => __( 'Glavni naslov', WF_THEME_TEXT_DOMAIN ), 'type' => 'textarea' ),
				array( 'id' => 'wf_hero_subheadline', 'label' => __( 'Uvodno besedilo', WF_THEME_TEXT_DOMAIN ), 'type' => 'textarea' ),
				array( 'id' => 'wf_hero_primary_cta', 'label' => __( 'Glavni gumb', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_hero_secondary_cta', 'label' => __( 'Drugi gumb', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_quick_contact_label', 'label' => __( 'Kartica – nadnaslov', WF_THEME_TEXT_DOMAIN ) ),
			),
		),
		'wf_services_section' => array(
			'title'  => __( 'Storitve', WF_THEME_TEXT_DOMAIN ),
			'fields' => array(
				array( 'id' => 'wf_services_eyebrow', 'label' => __( 'Nadnaslov', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_services_title', 'label' => __( 'Naslov', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_services_intro', 'label' => __( 'Uvodno besedilo', WF_THEME_TEXT_DOMAIN ), 'type' => 'textarea' ),
			),
		),
		'wf_benefits_section' => array(
			'title'  => __( 'Prednosti', WF_THEME_TEXT_DOMAIN ),
			'fields' => array(),
		),
		'wf_about_section' => array(
			'title'  => __( 'O podjetju', WF_THEME_TEXT_DOMAIN ),
			'fields' => array(
				array( 'id' => 'wf_about_eyebrow', 'label' => __( 'Nadnaslov', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_about_title', 'label' => __( 'Naslov', WF_THEME_TEXT_DOMAIN ) ),
			),
		),
		'wf_faq_section' => array(
			'title'  => __( 'Pogosta vprašanja', WF_THEME_TEXT_DOMAIN ),
			'fields' => array(
				array( 'id' => 'wf_faq_eyebrow', 'label' => __( 'Nadnaslov', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_faq_title', 'label' => __( 'Naslov', WF_THEME_TEXT_DOMAIN ) ),
			),
		),
		'wf_contact_section' => array(
			'title'       => __( 'Kontakt in Forminator', WF_THEME_TEXT_DOMAIN ),
			'description' => __( 'Forminator obrazec se prikaže, ko vnesete njegov številčni ID.', WF_THEME_TEXT_DOMAIN ),
			'fields'      => array(
				array( 'id' => 'wf_contact_eyebrow', 'label' => __( 'Nadnaslov', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_cta_headline', 'label' => __( 'Kontaktni naslov', WF_THEME_TEXT_DOMAIN ), 'type' => 'textarea' ),
				array( 'id' => 'wf_cta_text', 'label' => __( 'Kontaktno besedilo', WF_THEME_TEXT_DOMAIN ), 'type' => 'textarea' ),
				array( 'id' => 'wf_cta_label', 'label' => __( 'Besedilo kontaktnega gumba', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_form_title', 'label' => __( 'Naslov nad obrazcem', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_form_intro', 'label' => __( 'Besedilo nad obrazcem', WF_THEME_TEXT_DOMAIN ), 'type' => 'textarea' ),
				array(
					'id'          => 'wf_forminator_id',
					'label'       => __( 'Forminator ID obrazca', WF_THEME_TEXT_DOMAIN ),
					'type'        => 'number',
					'sanitize'    => 'absint',
					'description' => __( 'Pri shortcodu [forminator_form id="123"] vnesite 123.', WF_THEME_TEXT_DOMAIN ),
				),
			),
		),
		'wf_seo_section' => array(
			'title'       => __( 'Osnovni SEO', WF_THEME_TEXT_DOMAIN ),
			'description' => __( 'Če namestite Rank Math, Yoast ali AIOSEO, tema samodejno prepusti meta oznake vtičniku.', WF_THEME_TEXT_DOMAIN ),
			'fields'      => array(
				array( 'id' => 'wf_seo_title', 'label' => __( 'SEO naslov', WF_THEME_TEXT_DOMAIN ) ),
				array( 'id' => 'wf_seo_description', 'label' => __( 'Meta opis', WF_THEME_TEXT_DOMAIN ), 'type' => 'textarea' ),
				array( 'id' => 'wf_footer_note', 'label' => __( 'Besedilo v nogi', WF_THEME_TEXT_DOMAIN ) ),
			),
		),
	);

	for ( $index = 1; $index <= 6; $index++ ) {
		$schema['wf_services_section']['fields'][] = array(
			'id'    => 'wf_service_' . $index . '_title',
			'label' => sprintf( __( 'Storitev %d – naslov', WF_THEME_TEXT_DOMAIN ), $index ),
		);
		$schema['wf_services_section']['fields'][] = array(
			'id'    => 'wf_service_' . $index . '_text',
			'label' => sprintf( __( 'Storitev %d – opis', WF_THEME_TEXT_DOMAIN ), $index ),
			'type'  => 'textarea',
		);
		$schema['wf_benefits_section']['fields'][] = array(
			'id'    => 'wf_benefit_' . $index . '_title',
			'label' => sprintf( __( 'Prednost %d – naslov', WF_THEME_TEXT_DOMAIN ), $index ),
		);
		$schema['wf_benefits_section']['fields'][] = array(
			'id'    => 'wf_benefit_' . $index . '_text',
			'label' => sprintf( __( 'Prednost %d – opis', WF_THEME_TEXT_DOMAIN ), $index ),
			'type'  => 'textarea',
		);
		$schema['wf_faq_section']['fields'][] = array(
			'id'    => 'wf_faq_' . $index . '_question',
			'label' => sprintf( __( 'Vprašanje %d', WF_THEME_TEXT_DOMAIN ), $index ),
		);
		$schema['wf_faq_section']['fields'][] = array(
			'id'    => 'wf_faq_' . $index . '_answer',
			'label' => sprintf( __( 'Odgovor %d', WF_THEME_TEXT_DOMAIN ), $index ),
			'type'  => 'textarea',
		);
	}

	for ( $index = 1; $index <= 3; $index++ ) {
		$schema['wf_about_section']['fields'][] = array(
			'id'    => 'wf_about_paragraph_' . $index,
			'label' => sprintf( __( 'Odstavek %d', WF_THEME_TEXT_DOMAIN ), $index ),
			'type'  => 'textarea',
		);
	}

	return $schema;
}

/**
 * Register all client-editable values.
 *
 * @param WP_Customize_Manager $wp_customize Customizer manager.
 */
function wf_theme_customize_register( $wp_customize ) {
	$wp_customize->add_panel(
		'wf_theme_content_panel',
		array(
			'title'       => __( 'Website Factory – vsebina', WF_THEME_TEXT_DOMAIN ),
			'description' => __( 'Urejajte besedila in kontaktne podatke brez poseganja v kodo. Dizajn in odzivnost ostaneta zaščitena v temi.', WF_THEME_TEXT_DOMAIN ),
			'priority'    => 30,
		)
	);

	$priority = 10;
	foreach ( wf_theme_customizer_schema() as $section_id => $section ) {
		$wp_customize->add_section(
			$section_id,
			array(
				'title'       => $section['title'],
				'description' => isset( $section['description'] ) ? $section['description'] : '',
				'panel'       => 'wf_theme_content_panel',
				'priority'    => $priority,
			)
		);
		$priority += 10;

		foreach ( $section['fields'] as $field ) {
			$type     = isset( $field['type'] ) ? $field['type'] : 'text';
			$sanitize = isset( $field['sanitize'] ) ? $field['sanitize'] : ( 'textarea' === $type ? 'sanitize_textarea_field' : 'sanitize_text_field' );

			$wp_customize->add_setting(
				$field['id'],
				array(
					'default'           => wf_theme_default( $field['id'] ),
					'type'              => 'theme_mod',
					'capability'        => 'edit_theme_options',
					'transport'         => 'refresh',
					'sanitize_callback' => $sanitize,
				)
			);

			$control = array(
				'label'       => $field['label'],
				'description' => isset( $field['description'] ) ? $field['description'] : '',
				'section'     => $section_id,
				'type'        => $type,
			);

			if ( isset( $field['choices'] ) ) {
				$control['choices'] = $field['choices'];
			}
			if ( 'number' === $type ) {
				$control['input_attrs'] = array( 'min' => 0, 'step' => 1 );
			}

			$wp_customize->add_control( $field['id'], $control );
		}
	}
}
add_action( 'customize_register', 'wf_theme_customize_register' );`.trim()}\n`;
}

export function renderForminatorPhp(): string {
  return `${String.raw`<?php
/**
 * Forminator integration and setup guidance.
 *
 * @package Website_Factory_Client_Theme
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Whether Forminator can render forms.
 *
 * @return bool
 */
function wf_theme_forminator_available() {
	return shortcode_exists( 'forminator_form' );
}

/**
 * Render the configured Forminator form or a safe fallback.
 */
function wf_theme_render_contact_form() {
	$form_id = wf_theme_get_int( 'wf_forminator_id' );

	if ( $form_id > 0 && wf_theme_forminator_available() ) {
		echo do_shortcode( '[forminator_form id="' . absint( $form_id ) . '"]' ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Trusted plugin shortcode output.
		return;
	}

	$email_href = wf_theme_email_href();
	$phone_href = wf_theme_phone_href();
	?>
	<div class="wf-form-fallback">
		<h3><?php echo esc_html( wf_theme_get( 'wf_form_title', __( 'Pošljite povpraševanje', WF_THEME_TEXT_DOMAIN ) ) ); ?></h3>
		<p><?php echo esc_html( wf_theme_get( 'wf_form_intro', __( 'Obrazec bo na voljo po nastavitvi Forminatorja. Do takrat nas lahko kontaktirate neposredno.', WF_THEME_TEXT_DOMAIN ) ) ); ?></p>
		<div class="demo-actions">
			<?php if ( $email_href ) : ?>
				<a class="demo-button demo-button-primary" href="<?php echo esc_url( $email_href ); ?>"><?php echo esc_html( wf_theme_get( 'wf_cta_label', __( 'Pošljite povpraševanje', WF_THEME_TEXT_DOMAIN ) ) ); ?></a>
			<?php endif; ?>
			<?php if ( $phone_href ) : ?>
				<a class="demo-button demo-button-ghost" href="<?php echo esc_url( $phone_href ); ?>"><?php esc_html_e( 'Pokličite', WF_THEME_TEXT_DOMAIN ); ?></a>
			<?php endif; ?>
		</div>
		<?php if ( current_user_can( 'edit_theme_options' ) ) : ?>
			<p class="wf-admin-hint">
				<?php
				echo wp_kses_post(
					sprintf(
						/* translators: %s: Customizer URL. */
						__( 'Skrbnik: namestite Forminator, ustvarite obrazec in vnesite njegov ID v <a href="%s">nastavitvah teme</a>.', WF_THEME_TEXT_DOMAIN ),
						esc_url( admin_url( 'customize.php?autofocus[section]=wf_contact_section' ) )
					)
				);
				?>
			</p>
		<?php endif; ?>
	</div>
	<?php
}

/**
 * Show a targeted admin notice while the form is not ready.
 */
function wf_theme_forminator_admin_notice() {
	if ( ! current_user_can( 'edit_theme_options' ) ) {
		return;
	}

	$screen = function_exists( 'get_current_screen' ) ? get_current_screen() : null;
	if ( $screen && ! in_array( $screen->base, array( 'dashboard', 'themes', 'appearance_page_wf-theme-setup' ), true ) ) {
		return;
	}

	$form_id = wf_theme_get_int( 'wf_forminator_id' );
	if ( wf_theme_forminator_available() && $form_id > 0 ) {
		return;
	}

	$customize_url = admin_url( 'customize.php?autofocus[section]=wf_contact_section' );
	$plugin_url    = admin_url( 'plugin-install.php?s=Forminator&tab=search&type=term' );
	?>
	<div class="notice notice-warning is-dismissible">
		<p>
			<strong><?php esc_html_e( 'Website Factory: kontaktni obrazec še ni povezan.', WF_THEME_TEXT_DOMAIN ); ?></strong>
			<?php if ( ! wf_theme_forminator_available() ) : ?>
				<a href="<?php echo esc_url( $plugin_url ); ?>"><?php esc_html_e( 'Namesti Forminator', WF_THEME_TEXT_DOMAIN ); ?></a>
			<?php else : ?>
				<a href="<?php echo esc_url( $customize_url ); ?>"><?php esc_html_e( 'Vnesi Forminator ID', WF_THEME_TEXT_DOMAIN ); ?></a>
			<?php endif; ?>
		</p>
	</div>
	<?php
}
add_action( 'admin_notices', 'wf_theme_forminator_admin_notice' );`.trim()}\n`;
}

export function renderSeoPhp(): string {
  return `${String.raw`<?php
/**
 * Lightweight SEO fallback.
 *
 * @package Website_Factory_Client_Theme
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Detect common SEO plugins to avoid duplicate metadata.
 *
 * @return bool
 */
function wf_theme_has_seo_plugin() {
	return defined( 'WPSEO_VERSION' )
		|| defined( 'RANK_MATH_VERSION' )
		|| defined( 'AIOSEO_VERSION' )
		|| class_exists( 'WPSEO_Frontend' )
		|| class_exists( 'RankMath' )
		|| class_exists( 'AIOSEO\\Plugin\\AIOSEO' );
}

/**
 * Use the generated SEO title on the front page when no SEO plugin owns it.
 *
 * @param array<string, string> $parts Document title parts.
 * @return array<string, string>
 */
function wf_theme_document_title_parts( $parts ) {
	if ( is_front_page() && ! wf_theme_has_seo_plugin() ) {
		$title = trim( wf_theme_get( 'wf_seo_title' ) );
		if ( $title ) {
			$parts['title'] = $title;
			unset( $parts['site'], $parts['tagline'] );
		}
	}

	return $parts;
}
add_filter( 'document_title_parts', 'wf_theme_document_title_parts' );

/**
 * Output description, canonical, Open Graph and conservative Organization JSON-LD.
 */
function wf_theme_basic_seo_output() {
	if ( ! is_front_page() || wf_theme_has_seo_plugin() ) {
		return;
	}

	$title       = trim( wf_theme_get( 'wf_seo_title', wf_theme_business_name() ) );
	$description = trim( wf_theme_get( 'wf_seo_description' ) );
	$canonical   = home_url( '/' );

	if ( $description ) {
		echo '<meta name="description" content="' . esc_attr( $description ) . '">' . "\n";
	}
	if ( ! is_singular() ) {
		echo '<link rel="canonical" href="' . esc_url( $canonical ) . '">' . "\n";
	}
	echo '<meta property="og:type" content="website">' . "\n";
	echo '<meta property="og:title" content="' . esc_attr( $title ) . '">' . "\n";
	if ( $description ) {
		echo '<meta property="og:description" content="' . esc_attr( $description ) . '">' . "\n";
	}
	echo '<meta property="og:url" content="' . esc_url( $canonical ) . '">' . "\n";

	$schema = array(
		'@context' => 'https://schema.org',
		'@type'    => 'Organization',
		'name'     => wf_theme_business_name(),
		'url'      => $canonical,
	);

	$email = sanitize_email( wf_theme_get( 'wf_email' ) );
	$phone = trim( wf_theme_get( 'wf_phone' ) );
	if ( $email ) {
		$schema['email'] = $email;
	}
	if ( $phone ) {
		$schema['telephone'] = $phone;
	}
	if ( wf_theme_location() ) {
		$schema['address'] = array(
			'@type'           => 'PostalAddress',
			'streetAddress'   => wf_theme_get( 'wf_address' ),
			'addressLocality' => wf_theme_get( 'wf_city' ),
			'addressCountry'  => wf_theme_get( 'wf_country_code', 'SI' ),
		);
	}

	$encoded = wp_json_encode(
		$schema,
		JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT
	);
	if ( $encoded ) {
		echo '<script type="application/ld+json">' . $encoded . '</script>' . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- JSON is encoded with HEX flags.
	}
}
add_action( 'wp_head', 'wf_theme_basic_seo_output', 2 );`.trim()}\n`;
}

export function renderAdminPhp(): string {
  return `${String.raw`<?php
/**
 * Appearance > Website Factory setup page.
 *
 * @package Website_Factory_Client_Theme
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Register the setup page.
 */
function wf_theme_register_setup_page() {
	add_theme_page(
		__( 'Website Factory setup', WF_THEME_TEXT_DOMAIN ),
		__( 'Website Factory', WF_THEME_TEXT_DOMAIN ),
		'edit_theme_options',
		'wf-theme-setup',
		'wf_theme_render_setup_page'
	);
}
add_action( 'admin_menu', 'wf_theme_register_setup_page' );

/**
 * Render the setup page.
 */
function wf_theme_render_setup_page() {
	if ( ! current_user_can( 'edit_theme_options' ) ) {
		return;
	}

	$forminator_ready = wf_theme_forminator_available();
	$form_id          = wf_theme_get_int( 'wf_forminator_id' );
	$customize_url    = admin_url( 'customize.php?autofocus[panel]=wf_theme_content_panel' );
	$form_url         = admin_url( 'customize.php?autofocus[section]=wf_contact_section' );
	$plugins_url      = admin_url( 'plugin-install.php?s=Forminator&tab=search&type=term' );
	?>
	<div class="wrap">
		<h1><?php esc_html_e( 'Website Factory – nastavitev teme', WF_THEME_TEXT_DOMAIN ); ?></h1>
		<p><?php esc_html_e( 'Tema je generirana iz potrjene demo strani. Besedila in kontaktne podatke urejate brez poseganja v PHP.', WF_THEME_TEXT_DOMAIN ); ?></p>

		<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px;max-width:1100px;margin-top:24px">
			<div class="card" style="max-width:none">
				<h2><?php esc_html_e( '1. Vsebina', WF_THEME_TEXT_DOMAIN ); ?></h2>
				<p><?php esc_html_e( 'Uredite naslov, storitve, prednosti, predstavitev, vprašanja, kontakt in SEO.', WF_THEME_TEXT_DOMAIN ); ?></p>
				<p><a class="button button-primary" href="<?php echo esc_url( $customize_url ); ?>"><?php esc_html_e( 'Odpri urejanje vsebine', WF_THEME_TEXT_DOMAIN ); ?></a></p>
			</div>

			<div class="card" style="max-width:none">
				<h2><?php esc_html_e( '2. Kontaktni obrazec', WF_THEME_TEXT_DOMAIN ); ?></h2>
				<p>
					<?php echo $forminator_ready ? esc_html__( 'Forminator je aktiven.', WF_THEME_TEXT_DOMAIN ) : esc_html__( 'Forminator še ni aktiven.', WF_THEME_TEXT_DOMAIN ); ?>
					<?php echo $form_id > 0 ? esc_html( sprintf( __( ' Nastavljen ID: %d.', WF_THEME_TEXT_DOMAIN ), $form_id ) ) : esc_html__( ' ID obrazca še ni nastavljen.', WF_THEME_TEXT_DOMAIN ); ?>
				</p>
				<?php if ( ! $forminator_ready ) : ?>
					<p><a class="button" href="<?php echo esc_url( $plugins_url ); ?>"><?php esc_html_e( 'Poišči Forminator', WF_THEME_TEXT_DOMAIN ); ?></a></p>
				<?php else : ?>
					<p><a class="button" href="<?php echo esc_url( $form_url ); ?>"><?php esc_html_e( 'Nastavi ID obrazca', WF_THEME_TEXT_DOMAIN ); ?></a></p>
				<?php endif; ?>
			</div>

			<div class="card" style="max-width:none">
				<h2><?php esc_html_e( '3. Pred objavo', WF_THEME_TEXT_DOMAIN ); ?></h2>
				<ul style="list-style:disc;padding-left:20px">
					<li><?php esc_html_e( 'Preverite vsa besedila in kontaktne podatke.', WF_THEME_TEXT_DOMAIN ); ?></li>
					<li><?php esc_html_e( 'Nastavite prejemnika Forminator obvestil in oddajte testni obrazec.', WF_THEME_TEXT_DOMAIN ); ?></li>
					<li><?php esc_html_e( 'Omogočite Turnstile, hCaptcha ali reCAPTCHA ter posodobitve vtičnikov.', WF_THEME_TEXT_DOMAIN ); ?></li>
					<li><?php esc_html_e( 'Nastavite SSL, politiko zasebnosti, varnostne kopije in SMTP.', WF_THEME_TEXT_DOMAIN ); ?></li>
				</ul>
			</div>
		</div>
	</div>
	<?php
}`.trim()}\n`;
}

export function renderHeaderPhp(): string {
  return `${String.raw`<?php
/**
 * Site header.
 *
 * @package Website_Factory_Client_Theme
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wf_variant = wf_theme_sanitize_variant( wf_theme_get( 'wf_theme_variant', 'slate' ) );
$wf_name    = wf_theme_business_name();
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
<a class="screen-reader-text skip-link" href="#vsebina"><?php esc_html_e( 'Preskoči na vsebino', WF_THEME_TEXT_DOMAIN ); ?></a>
<div class="demo-site theme-<?php echo esc_attr( $wf_variant ); ?>">
	<header class="demo-header" data-wf-header>
		<div class="demo-logo">
			<?php if ( has_custom_logo() ) : ?>
				<?php the_custom_logo(); ?>
			<?php else : ?>
				<a class="wf-logo-fallback" href="<?php echo esc_url( home_url( '/' ) ); ?>" rel="home" aria-label="<?php echo esc_attr( $wf_name ); ?>">
					<span><?php echo esc_html( wf_theme_logo_initial() ); ?></span>
					<strong><?php echo esc_html( $wf_name ); ?></strong>
				</a>
			<?php endif; ?>
		</div>

		<button class="wf-menu-toggle" type="button" aria-expanded="false" aria-controls="wf-primary-navigation">
			<span class="screen-reader-text"><?php esc_html_e( 'Odpri meni', WF_THEME_TEXT_DOMAIN ); ?></span>
			<span aria-hidden="true"></span><span aria-hidden="true"></span><span aria-hidden="true"></span>
		</button>

		<nav id="wf-primary-navigation" aria-label="<?php esc_attr_e( 'Glavna navigacija', WF_THEME_TEXT_DOMAIN ); ?>">
			<a href="<?php echo esc_url( wf_theme_section_url( 'storitve' ) ); ?>"><?php echo esc_html( wf_theme_get( 'wf_nav_services', __( 'Storitve', WF_THEME_TEXT_DOMAIN ) ) ); ?></a>
			<a href="<?php echo esc_url( wf_theme_section_url( 'o-nas' ) ); ?>"><?php echo esc_html( wf_theme_get( 'wf_nav_about', __( 'O podjetju', WF_THEME_TEXT_DOMAIN ) ) ); ?></a>
			<a href="<?php echo esc_url( wf_theme_section_url( 'pogosta-vprasanja' ) ); ?>"><?php echo esc_html( wf_theme_get( 'wf_nav_faq', __( 'Vprašanja', WF_THEME_TEXT_DOMAIN ) ) ); ?></a>
			<a class="demo-nav-cta" href="<?php echo esc_url( wf_theme_section_url( 'kontakt' ) ); ?>"><?php echo esc_html( wf_theme_get( 'wf_nav_contact', __( 'Kontakt', WF_THEME_TEXT_DOMAIN ) ) ); ?></a>
		</nav>
	</header>`.trim()}\n`;
}

export function renderFooterPhp(): string {
  return `${String.raw`<?php
/**
 * Site footer.
 *
 * @package Website_Factory_Client_Theme
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$wf_location   = wf_theme_location();
$wf_privacy_url = get_privacy_policy_url();
?>
	<footer class="demo-footer">
		<div>
			<strong><?php echo esc_html( wf_theme_business_name() ); ?></strong>
			<span><?php echo esc_html( $wf_location ? $wf_location : __( 'Slovenija', WF_THEME_TEXT_DOMAIN ) ); ?></span>
		</div>
		<div class="wf-footer-meta">
			<p>&copy; <?php echo esc_html( gmdate( 'Y' ) ); ?> <?php echo esc_html( wf_theme_get( 'wf_footer_note', wf_theme_business_name() ) ); ?></p>
			<?php if ( $wf_privacy_url ) : ?>
				<a href="<?php echo esc_url( $wf_privacy_url ); ?>"><?php esc_html_e( 'Politika zasebnosti', WF_THEME_TEXT_DOMAIN ); ?></a>
			<?php endif; ?>
		</div>
	</footer>
</div>
<?php wp_footer(); ?>
</body>
</html>`.trim()}\n`;
}

export function renderFrontPagePhp(): string {
  return `${String.raw`<?php
/**
 * Generated one-page front page.
 *
 * @package Website_Factory_Client_Theme
 */

get_header();

$wf_name       = wf_theme_business_name();
$wf_location   = wf_theme_location();
$wf_phone      = wf_theme_get( 'wf_phone' );
$wf_email      = sanitize_email( wf_theme_get( 'wf_email' ) );
$wf_phone_href = wf_theme_phone_href();
$wf_email_href = wf_theme_email_href();
$wf_primary    = '#kontakt';
$wf_services   = wf_theme_content_items( 'wf_service', 6 );
$wf_benefits   = wf_theme_content_items( 'wf_benefit', 6 );
$wf_faq        = wf_theme_content_items( 'wf_faq', 6, 'question', 'answer' );
?>
<main id="vsebina">
	<section class="demo-hero" id="vrh">
		<div class="demo-hero-copy">
			<p class="demo-eyebrow"><?php echo esc_html( wf_theme_get( 'wf_hero_eyebrow' ) ); ?></p>
			<h1><?php echo esc_html( wf_theme_get( 'wf_hero_headline' ) ); ?></h1>
			<p><?php echo esc_html( wf_theme_get( 'wf_hero_subheadline' ) ); ?></p>
			<div class="demo-actions">
				<a class="demo-button demo-button-primary" href="<?php echo esc_url( $wf_primary ); ?>"><?php echo esc_html( wf_theme_get( 'wf_hero_primary_cta' ) ); ?></a>
				<a class="demo-button demo-button-ghost" href="#storitve"><?php echo esc_html( wf_theme_get( 'wf_hero_secondary_cta', __( 'Preglej storitve', WF_THEME_TEXT_DOMAIN ) ) ); ?></a>
			</div>
		</div>

		<aside class="demo-hero-card">
			<span class="demo-card-kicker"><?php echo esc_html( wf_theme_get( 'wf_quick_contact_label', __( 'Hiter stik', WF_THEME_TEXT_DOMAIN ) ) ); ?></span>
			<h2><?php echo esc_html( $wf_name ); ?></h2>
			<p><?php echo esc_html( $wf_location ? $wf_location : __( 'Slovenija', WF_THEME_TEXT_DOMAIN ) ); ?></p>
			<div class="demo-contact-lines">
				<?php if ( $wf_phone && $wf_phone_href ) : ?><a href="<?php echo esc_url( $wf_phone_href ); ?>"><?php echo esc_html( $wf_phone ); ?></a><?php endif; ?>
				<?php if ( $wf_email && $wf_email_href ) : ?><a href="<?php echo esc_url( $wf_email_href ); ?>"><?php echo esc_html( $wf_email ); ?></a><?php endif; ?>
				<?php if ( ! $wf_phone && ! $wf_email ) : ?><span><?php esc_html_e( 'Kontaktni podatki bodo dopolnjeni.', WF_THEME_TEXT_DOMAIN ); ?></span><?php endif; ?>
			</div>
		</aside>
	</section>

	<section class="demo-section" id="storitve" data-section>
		<div class="demo-section-heading">
			<p class="demo-eyebrow"><?php echo esc_html( wf_theme_get( 'wf_services_eyebrow', __( 'Kaj lahko uredimo', WF_THEME_TEXT_DOMAIN ) ) ); ?></p>
			<h2><?php echo esc_html( wf_theme_get( 'wf_services_title', __( 'Pregled storitev', WF_THEME_TEXT_DOMAIN ) ) ); ?></h2>
			<p><?php echo esc_html( wf_theme_get( 'wf_services_intro' ) ); ?></p>
		</div>
		<div class="demo-service-grid">
			<?php foreach ( $wf_services as $wf_index => $wf_service ) : ?>
				<article class="demo-service-card">
					<span><?php echo esc_html( str_pad( (string) ( $wf_index + 1 ), 2, '0', STR_PAD_LEFT ) ); ?></span>
					<h3><?php echo esc_html( $wf_service['title'] ); ?></h3>
					<p><?php echo esc_html( $wf_service['text'] ); ?></p>
				</article>
			<?php endforeach; ?>
		</div>
	</section>

	<?php if ( $wf_benefits ) : ?>
		<section class="demo-band" aria-label="<?php esc_attr_e( 'Prednosti', WF_THEME_TEXT_DOMAIN ); ?>">
			<div class="demo-benefit-grid">
				<?php foreach ( $wf_benefits as $wf_benefit ) : ?>
					<article>
						<h3><?php echo esc_html( $wf_benefit['title'] ); ?></h3>
						<p><?php echo esc_html( $wf_benefit['text'] ); ?></p>
					</article>
				<?php endforeach; ?>
			</div>
		</section>
	<?php endif; ?>

	<section class="demo-section demo-about" id="o-nas" data-section>
		<div>
			<p class="demo-eyebrow"><?php echo esc_html( wf_theme_get( 'wf_about_eyebrow', __( 'Predstavitev', WF_THEME_TEXT_DOMAIN ) ) ); ?></p>
			<h2><?php echo esc_html( wf_theme_get( 'wf_about_title' ) ); ?></h2>
		</div>
		<div class="demo-about-copy">
			<?php for ( $wf_index = 1; $wf_index <= 3; $wf_index++ ) : ?>
				<?php $wf_paragraph = trim( wf_theme_get( 'wf_about_paragraph_' . $wf_index ) ); ?>
				<?php if ( $wf_paragraph ) : ?><p><?php echo esc_html( $wf_paragraph ); ?></p><?php endif; ?>
			<?php endfor; ?>
		</div>
	</section>

	<?php if ( $wf_faq ) : ?>
		<section class="demo-section demo-faq" id="pogosta-vprasanja" data-section>
			<div class="demo-section-heading">
				<p class="demo-eyebrow"><?php echo esc_html( wf_theme_get( 'wf_faq_eyebrow', __( 'Pred povpraševanjem', WF_THEME_TEXT_DOMAIN ) ) ); ?></p>
				<h2><?php echo esc_html( wf_theme_get( 'wf_faq_title', __( 'Pogosta vprašanja', WF_THEME_TEXT_DOMAIN ) ) ); ?></h2>
			</div>
			<div class="demo-faq-list">
				<?php foreach ( $wf_faq as $wf_item ) : ?>
					<details>
						<summary><?php echo esc_html( $wf_item['title'] ); ?></summary>
						<p><?php echo esc_html( $wf_item['text'] ); ?></p>
					</details>
				<?php endforeach; ?>
			</div>
		</section>
	<?php endif; ?>

	<section class="wf-contact-section" id="kontakt" data-section>
		<div class="wf-contact-grid">
			<div class="wf-contact-copy">
				<p class="demo-eyebrow"><?php echo esc_html( wf_theme_get( 'wf_contact_eyebrow', __( 'Naslednji korak', WF_THEME_TEXT_DOMAIN ) ) ); ?></p>
				<h2><?php echo esc_html( wf_theme_get( 'wf_cta_headline' ) ); ?></h2>
				<p><?php echo esc_html( wf_theme_get( 'wf_cta_text' ) ); ?></p>
				<div class="wf-contact-details">
					<?php if ( $wf_phone && $wf_phone_href ) : ?><a href="<?php echo esc_url( $wf_phone_href ); ?>"><?php echo esc_html( $wf_phone ); ?></a><?php endif; ?>
					<?php if ( $wf_email && $wf_email_href ) : ?><a href="<?php echo esc_url( $wf_email_href ); ?>"><?php echo esc_html( $wf_email ); ?></a><?php endif; ?>
				</div>
			</div>
			<div class="wf-form-card">
				<?php wf_theme_render_contact_form(); ?>
			</div>
		</div>
	</section>
</main>
<?php get_footer(); ?>`.trim()}\n`;
}

export function renderIndexPhp(): string {
  return `${String.raw`<?php
/**
 * Fallback content template.
 *
 * @package Website_Factory_Client_Theme
 */

get_header();
?>
<main id="vsebina" class="demo-section wf-content-page">
	<?php if ( have_posts() ) : ?>
		<?php while ( have_posts() ) : ?>
			<?php the_post(); ?>
			<article <?php post_class( 'wf-content-card' ); ?>>
				<h1><?php the_title(); ?></h1>
				<div class="entry-content"><?php the_content(); ?></div>
			</article>
		<?php endwhile; ?>
		<?php the_posts_pagination(); ?>
	<?php else : ?>
		<article class="wf-content-card"><h1><?php esc_html_e( 'Vsebina ni bila najdena.', WF_THEME_TEXT_DOMAIN ); ?></h1></article>
	<?php endif; ?>
</main>
<?php get_footer(); ?>`.trim()}\n`;
}

export function renderPagePhp(): string {
  return `${String.raw`<?php
/**
 * Page template.
 *
 * @package Website_Factory_Client_Theme
 */

get_header();
?>
<main id="vsebina" class="demo-section wf-content-page">
	<?php while ( have_posts() ) : ?>
		<?php the_post(); ?>
		<article <?php post_class( 'wf-content-card' ); ?>>
			<h1><?php the_title(); ?></h1>
			<div class="entry-content"><?php the_content(); ?></div>
		</article>
	<?php endwhile; ?>
</main>
<?php get_footer(); ?>`.trim()}\n`;
}

export function render404Php(): string {
  return `${String.raw`<?php
/**
 * 404 template.
 *
 * @package Website_Factory_Client_Theme
 */

get_header();
?>
<main id="vsebina" class="demo-section wf-content-page">
	<article class="wf-content-card">
		<p class="demo-eyebrow"><?php esc_html_e( 'Napaka 404', WF_THEME_TEXT_DOMAIN ); ?></p>
		<h1><?php esc_html_e( 'Te strani ni mogoče najti.', WF_THEME_TEXT_DOMAIN ); ?></h1>
		<p><?php esc_html_e( 'Povezava je morda zastarela ali napačna.', WF_THEME_TEXT_DOMAIN ); ?></p>
		<a class="demo-button demo-button-primary" href="<?php echo esc_url( home_url( '/' ) ); ?>"><?php esc_html_e( 'Nazaj na domačo stran', WF_THEME_TEXT_DOMAIN ); ?></a>
	</article>
</main>
<?php get_footer(); ?>`.trim()}\n`;
}

export function renderCommentsPhp(): string {
  return `${String.raw`<?php
/**
 * Comments template.
 *
 * @package Website_Factory_Client_Theme
 */

if ( post_password_required() ) {
	return;
}
?>
<section id="comments" class="wf-comments">
	<?php if ( have_comments() ) : ?>
		<h2><?php esc_html_e( 'Komentarji', WF_THEME_TEXT_DOMAIN ); ?></h2>
		<ol class="comment-list"><?php wp_list_comments( array( 'style' => 'ol', 'short_ping' => true ) ); ?></ol>
		<?php the_comments_navigation(); ?>
	<?php endif; ?>
	<?php comment_form(); ?>
</section>`.trim()}\n`;
}
