/**
 * Editor del bloque tienda-sofi/products-layout.
 *
 * Escrito sin JSX para no necesitar un paso de compilación:
 * usa los globals de WordPress (wp.*) declarados en index.asset.php.
 */
( function ( wp ) {
	const { registerBlockType } = wp.blocks;
	const { createElement: el, Fragment } = wp.element;
	const { __, sprintf } = wp.i18n;
	const { useSelect } = wp.data;
	const { store: coreStore } = wp.coreData;
	const { useBlockProps, InspectorControls, MediaUpload, MediaUploadCheck } = wp.blockEditor;
	const { PanelBody, SelectControl, Button, ToggleControl, Placeholder, Spinner, Disabled } = wp.components;
	const ServerSideRender = wp.serverSideRender;

	const MAX_ITEMS = 4;
	const EMPTY_ITEM = { categoryId: 0, imageId: 0, imageUrl: '' };

	/** Devuelve siempre un array de exactamente 4 slots. */
	function normalizeItems( items ) {
		const list = Array.isArray( items ) ? items.slice( 0, MAX_ITEMS ) : [];
		while ( list.length < MAX_ITEMS ) {
			list.push( { ...EMPTY_ITEM } );
		}
		return list;
	}

	function ItemPanel( { index, item, categories, usedIds, onChange } ) {
		const options = [ { label: __( '— Elegir categoría —', 'tienda-sofi' ), value: 0 } ].concat(
			categories
				// No permitir repetir una categoría ya elegida en otro slot.
				.filter( ( cat ) => cat.id === item.categoryId || ! usedIds.includes( cat.id ) )
				.map( ( cat ) => ( {
					label: sprintf( '%s (%d)', cat.name, cat.count ),
					value: cat.id,
				} ) )
		);

		const selected = categories.find( ( cat ) => cat.id === item.categoryId );
		const title = sprintf(
			/* translators: 1: número de slot, 2: nombre de categoría */
			__( 'Categoría %1$d: %2$s', 'tienda-sofi' ),
			index + 1,
			selected ? selected.name : __( 'sin elegir', 'tienda-sofi' )
		);

		return el(
			PanelBody,
			{ title, initialOpen: index === 0 },
			el( SelectControl, {
				label: __( 'Categoría de productos', 'tienda-sofi' ),
				value: item.categoryId,
				options,
				onChange: ( value ) => onChange( { categoryId: parseInt( value, 10 ) || 0 } ),
				__nextHasNoMarginBottom: true,
				__next40pxDefaultSize: true,
			} ),
			el(
				'div',
				{ style: { marginTop: '16px' } },
				el( 'p', { style: { marginBottom: '8px', fontWeight: 500 } }, __( 'Imagen', 'tienda-sofi' ) ),
				item.imageUrl &&
					el( 'img', {
						src: item.imageUrl,
						alt: '',
						style: { width: '100%', height: 'auto', display: 'block', marginBottom: '8px', borderRadius: '2px' },
					} ),
				el(
					MediaUploadCheck,
					null,
					el( MediaUpload, {
						onSelect: ( media ) =>
							onChange( {
								imageId: media.id,
								imageUrl:
									( media.sizes && media.sizes.large && media.sizes.large.url ) || media.url,
							} ),
						allowedTypes: [ 'image' ],
						value: item.imageId,
						render: ( { open } ) =>
							el(
								Button,
								{ variant: 'secondary', onClick: open },
								item.imageId
									? __( 'Cambiar imagen', 'tienda-sofi' )
									: __( 'Elegir imagen', 'tienda-sofi' )
							),
					} )
				),
				!! item.imageId &&
					el(
						Button,
						{
							variant: 'link',
							isDestructive: true,
							style: { marginLeft: '12px' },
							onClick: () => onChange( { imageId: 0, imageUrl: '' } ),
						},
						__( 'Quitar', 'tienda-sofi' )
					),
				! item.imageId &&
					el(
						'p',
						{ style: { fontSize: '12px', color: '#757575', marginTop: '8px' } },
						__( 'Si no se elige, se usa la miniatura de la categoría.', 'tienda-sofi' )
					)
			)
		);
	}

	function Edit( { attributes, setAttributes, name } ) {
		const blockProps = useBlockProps();
		const items = normalizeItems( attributes.items );

		const { categories, isLoading } = useSelect( ( select ) => {
			const query = { per_page: -1, hide_empty: false, orderby: 'name', order: 'asc' };
			const store = select( coreStore );
			return {
				categories: store.getEntityRecords( 'taxonomy', 'product_cat', query ) || [],
				isLoading: ! store.hasFinishedResolution( 'getEntityRecords', [ 'taxonomy', 'product_cat', query ] ),
			};
		}, [] );

		const updateItem = ( index, changes ) => {
			const next = items.map( ( item, i ) => ( i === index ? { ...item, ...changes } : item ) );
			setAttributes( { items: next } );
		};

		const usedIds = items.map( ( item ) => item.categoryId ).filter( Boolean );

		const inspector = el(
			InspectorControls,
			null,
			el(
				PanelBody,
				{ title: __( 'Opciones', 'tienda-sofi' ), initialOpen: true },
				el( ToggleControl, {
					label: __( 'Mostrar cantidad de productos', 'tienda-sofi' ),
					checked: attributes.showCount,
					onChange: ( showCount ) => setAttributes( { showCount } ),
					__nextHasNoMarginBottom: true,
				} )
			),
			isLoading
				? el( PanelBody, null, el( Spinner ) )
				: items.map( ( item, index ) =>
						el( ItemPanel, {
							key: index,
							index,
							item,
							categories,
							usedIds: usedIds.filter( ( id ) => id !== item.categoryId ),
							onChange: ( changes ) => updateItem( index, changes ),
						} )
				  )
		);

		let content;
		if ( ! usedIds.length ) {
			content = el(
				Placeholder,
				{
					icon: 'grid-view',
					label: __( 'Categorías destacadas', 'tienda-sofi' ),
					instructions: __(
						'Elegí hasta 4 categorías de productos y una imagen para cada una desde el panel lateral.',
						'tienda-sofi'
					),
				},
				isLoading && el( Spinner )
			);
		} else {
			content = el(
				Disabled,
				null,
				el( ServerSideRender, {
					block: name,
					attributes: { ...attributes, items },
					skipBlockSupportAttributes: true,
				} )
			);
		}

		return el( Fragment, null, inspector, el( 'div', blockProps, content ) );
	}

	registerBlockType( 'tienda-sofi/products-layout', {
		edit: Edit,
		save: () => null, // Renderizado dinámico en frontend/render.php
	} );
} )( window.wp );
