<?php
/**
 * Plugin Name: Tienda Sofi
 * Description: Bloques y funcionalidades a medida para Tienda Sofi.
 * Version:     1.0.0
 * Requires at least: 6.5
 * Requires PHP: 7.4
 * Text Domain: tienda-sofi
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'TIENDA_SOFI_PATH', plugin_dir_path( __FILE__ ) );
define( 'TIENDA_SOFI_URL', plugin_dir_url( __FILE__ ) );

require_once TIENDA_SOFI_PATH . 'include/blocks/products-layout/product-layout.php';
