<?php
/**
 * Render del bloque tienda-sofi/products-layout.
 *
 * Variables disponibles (provistas por WordPress):
 *
 * @var array    $attributes Atributos del bloque.
 * @var string   $content    Contenido interno (no se usa).
 * @var WP_Block $block      Instancia del bloque.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! taxonomy_exists( 'product_cat' ) ) {
	return;
}

$tienda_sofi_items      = isset( $attributes['items'] ) && is_array( $attributes['items'] ) ? array_slice( $attributes['items'], 0, 4 ) : array();
$tienda_sofi_show_count = ! isset( $attributes['showCount'] ) || $attributes['showCount'];
$tienda_sofi_cards      = array();

foreach ( $tienda_sofi_items as $tienda_sofi_item ) {
	$tienda_sofi_term_id = isset( $tienda_sofi_item['categoryId'] ) ? absint( $tienda_sofi_item['categoryId'] ) : 0;
	if ( ! $tienda_sofi_term_id ) {
		continue;
	}

	$tienda_sofi_term = get_term( $tienda_sofi_term_id, 'product_cat' );
	if ( ! $tienda_sofi_term || is_wp_error( $tienda_sofi_term ) ) {
		continue;
	}

	// Imagen elegida en el bloque; si no hay, la miniatura de la categoría.
	$tienda_sofi_image_id = isset( $tienda_sofi_item['imageId'] ) ? absint( $tienda_sofi_item['imageId'] ) : 0;
	if ( ! $tienda_sofi_image_id ) {
		$tienda_sofi_image_id = absint( get_term_meta( $tienda_sofi_term->term_id, 'thumbnail_id', true ) );
	}

	$tienda_sofi_link = get_term_link( $tienda_sofi_term );

	$tienda_sofi_cards[] = array(
		'term'     => $tienda_sofi_term,
		'image_id' => $tienda_sofi_image_id,
		'link'     => is_wp_error( $tienda_sofi_link ) ? '' : $tienda_sofi_link,
	);
}

if ( empty( $tienda_sofi_cards ) ) {
	return;
}

// Primera fila suele estar sobre el pliegue: no usar lazy loading en ella.
$tienda_sofi_eager = 2;
?>
<div <?php echo get_block_wrapper_attributes( array( 'class' => 'ts-products-layout' ) ); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
	<?php foreach ( $tienda_sofi_cards as $tienda_sofi_index => $tienda_sofi_card ) : ?>
		<?php
		$tienda_sofi_tag  = $tienda_sofi_card['link'] ? 'a' : 'div';
		$tienda_sofi_href = $tienda_sofi_card['link'] ? ' href="' . esc_url( $tienda_sofi_card['link'] ) . '"' : '';
		?>
		<<?php echo $tienda_sofi_tag; // phpcs:ignore ?> class="ts-products-layout__card"<?php echo $tienda_sofi_href; // phpcs:ignore ?>>
			<figure class="ts-products-layout__media">
				<?php
				if ( $tienda_sofi_card['image_id'] ) {
					echo wp_get_attachment_image(
						$tienda_sofi_card['image_id'],
						'large',
						false,
						array(
							'class'   => 'ts-products-layout__img',
							'alt'     => $tienda_sofi_card['term']->name,
							'loading' => $tienda_sofi_index < $tienda_sofi_eager ? 'eager' : 'lazy',
							'sizes'   => '(max-width: 689px) 100vw, 50vw',
						)
					);
				} elseif ( function_exists( 'wc_placeholder_img_src' ) ) {
					printf(
						'<img class="ts-products-layout__img" src="%s" alt="%s" loading="lazy" />',
						esc_url( wc_placeholder_img_src( 'large' ) ),
						esc_attr( $tienda_sofi_card['term']->name )
					);
				}
				?>
			</figure>
			<div class="ts-products-layout__content">
				<?php if ( $tienda_sofi_show_count ) : ?>
					<p class="ts-products-layout__count"><?php echo esc_html( number_format_i18n( $tienda_sofi_card['term']->count ) ); ?></p>
				<?php endif; ?>
				<h4 class="ts-products-layout__title"><?php echo esc_html( $tienda_sofi_card['term']->name ); ?></h4>
			</div>
		</<?php echo $tienda_sofi_tag; // phpcs:ignore ?>>
	<?php endforeach; ?>
</div>
