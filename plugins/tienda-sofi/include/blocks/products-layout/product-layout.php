<?php
/**
 * Registro del bloque "Categorías destacadas" (tienda-sofi/products-layout).
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

add_action( 'init', function () {
	register_block_type( __DIR__ );
} );
