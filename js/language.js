(() => {
const messages = {
  "Sets & singles": "Conjuntos y equipos individuales",
  "Open-box and mixed sets available. New Whirlpool pair $950.": "Conjuntos de caja abierta y mixtos. Par Whirlpool nuevo por $950.",
  "Text about sets": "Consultar conjuntos",
  "All conditions": "Todos los estados",
  "Condition": "Estado",
  "Open Box + Brand New": "Caja abierta + nuevo",
  "Open Box": "Caja abierta",
  "Brand-new appliances": "Electrodomésticos nuevos",
  "View models & prices": "Ver modelos y precios",
  "Washers, dryers, refrigerators, upright freezers and electric ranges": "Lavadoras, secadoras, refrigeradores, congeladores verticales y estufas eléctricas",
  "Brand New · Independently sourced": "Nuevo · Compra independiente",
  "Text to confirm availability": "Confirma la disponibilidad por mensaje",
  "Reference photos from Lowe’s. Tap to enlarge.": "Fotos de referencia de Lowe’s. Toca para ampliar.",
  "Free basic installation with local delivery. Delivery fees apply.": "Instalación básica gratis con entrega local. Se cobra el envío.",
  "Free washer hoses.": "Mangueras de lavadora gratis.",
  "Free range cord.": "Cable para estufa gratis.",
  "Free dryer cord. Vent duct excluded.": "Cable para secadora gratis. No incluye el ducto.",
  "Free washer hoses and dryer cord. Vent duct excluded.": "Mangueras y cable para secadora gratis. No incluye el ducto.",
  "Brand new · Confirm availability before visiting.": "Nuevos · Confirma la disponibilidad antes de venir.",
  "Prices shown are for new appliances. Open-box promotions do not apply.": "Precios para equipos nuevos. No aplican las promociones de caja abierta.",
  "We source our brand-new Whirlpool, LG, GE and Midea appliances separately from our open-box inventory. We currently carry Whirlpool only in brand-new condition.": "Compramos los equipos nuevos Whirlpool, LG, GE y Midea por separado. Solo tenemos Whirlpool nuevos.",
  "Our lowest-priced pair is brand new with factory warranties. Washer or dryer sold separately for $475 each.": "El conjunto más económico es nuevo con garantías de fábrica. Cada equipo cuesta $475 por separado.",
  "Washer & electric dryer bundles": "Paquetes para lavadora y secadora eléctrica",
  "Washer hoses + dryer cord + 5 ft vent": "Mangueras de lavadora + cable de secadora + ducto de 5 pies",
  "Washer hoses + dryer cord + 8 ft heavy-duty vent": "Mangueras de lavadora + cable de secadora + ducto reforzado de 8 pies",
  "Bundle total": "Total del paquete",
  "Free basic setup with local delivery when you buy the required parts from us.": "Instalación básica gratis con entrega local al comprar aquí las piezas necesarias.",
  "Delivery fees": "Tarifas de entrega",
  "Picking up? No delivery fee. Accessories are optional.": "Si recoges en tienda, no pagas entrega y los accesorios son opcionales.",
  "Price guide & comparisons (PDF)": "Precios y comparaciones (PDF en inglés)",
  "Washer & electric dryer kits": "Kits para lavadora y secadora eléctrica",
  "Both kits include washer hoses, a dryer cord and a vent.": "Ambos incluyen mangueras de lavadora, cable de secadora y ducto.",
  "5 ft vent": "Ducto de 5 pies",
  "8 ft heavy-duty vent": "Ducto reforzado de 8 pies",
  "Save $4": "Ahorra $4",
  "Save $8": "Ahorra $8",
  "Individual accessories": "Accesorios individuales",
  "Example photos from Certified Appliance Accessories via Lowe’s. Actual items may vary.": "Fotos de referencia de Certified Appliance Accessories en Lowe’s. Los artículos pueden variar.",
  "Parts only. Pickup has no delivery fee.": "Solo piezas. Si recoges en tienda, no pagas entrega.",
  "Your delivery fee depends on the appliance and location. Haul-away costs extra.": "La tarifa de entrega depende del electrodoméstico y de la ubicación. El retiro se cobra aparte.",
  "Delivery fee + selected accessories": "Tarifa de entrega + accesorios elegidos",
  "No delivery fee. Accessories are optional.": "Sin cargo por entrega. Los accesorios son opcionales.",
  "Pickup": "Recogida en tienda",
  "Washer & dryer kit (8 ft vent)": "Kit para lavadora y secadora (ducto de 8 pies)",
  "Basic installation is free only with local delivery and purchase of the required accessories from our store. Dishwashers are delivery only.": "La instalación básica es gratis solo con entrega local y la compra de los accesorios necesarios en nuestra tienda. Los lavavajillas solo se entregan, sin instalación.",
  "See delivery & accessory prices": "Ver tarifas de entrega y precios de accesorios",
  "Accessories are sold separately. Buy the required parts from us and get free basic installation with local delivery.": "Los accesorios se venden por separado. Compra las piezas necesarias en nuestra tienda y recibe instalación básica gratis con entrega local.",
  "See accessory prices": "Ver precios de accesorios",
  "Accessory prices": "Precios de accesorios",
  "Accessory": "Accesorio",
  "Price": "Precio",
  "Save $4 or $8": "Ahorra $4 u $8",
  "Both kits include washer hoses and a dryer power cord. Choose the 5 ft vent (save $4) or the 8 ft vent (save $8).": "Ambos kits incluyen mangueras de lavadora y cable de alimentación para secadora. Elige el ducto de 5 pies (ahorra $4) o el de 8 pies (ahorra $8).",
  "Refrigerator water line": "Línea de agua para refrigerador",
  "Washer hoses (pair)": "Mangueras de lavadora (par)",
  "Dryer power cord": "Cable de alimentación para secadora",
  "Dryer vent (5 ft)": "Ducto de secadora (5 pies)",
  "Heavy-duty dryer vent (8 ft)": "Ducto reforzado de secadora (8 pies)",
  "For higher wall vents": "Para salidas de ventilación altas en la pared",
  "Electric range power cord": "Cable de alimentación para estufa eléctrica",
  "Dishwasher installation kit": "Kit de instalación para lavavajillas",
  "Parts only. We do not install dishwashers.": "Solo piezas. No instalamos lavavajillas.",
  "Washer & dryer kit (5 ft vent)": "Kit para lavadora y secadora (ducto de 5 pies)",
  "We deliver & install": "Entregamos e instalamos",
  "Map": "Mapa",
  "Copy address": "Copiar dirección",
  "Address copied": "Dirección copiada",
  "Press and hold the address to copy": "Mantén pulsada la dirección para copiarla",
  "Appliances 4 Less Fayetteville | Open-Box & Scratch & Dent Appliances": "Appliances 4 Less Fayetteville | Electrodomésticos de caja abierta y con detalles estéticos",
  "Call the showroom · 910-224-6282": "Llama a la tienda · 910-224-6282",
  "Appliances 4 Less Home": "Inicio de Appliances 4 Less",
  "Starting prices": "Precios",
  "Holiday offers": "Ofertas",
  "Inventory": "Inventario",
  "Inventory categories": "Categorías",
  "Refrigerators": "Refrigeradores",
  "Check availability": "Consultar disponibilidad",
  "Washers": "Lavadoras",
  "Dryers": "Secadoras",
  "Dishwashers": "Lavavajillas",
  "Financing": "Financiamiento",
  "Visit the showroom": "Visítanos",
  "Scroll progress": "Progreso de lectura",
  "Ask for a price": "Consultar precio",
  "Open Mobile Navigation": "Abrir menú",
  "Call: 910-224-6282": "Llama al 910-224-6282",
  "Condition & Grading Standard": "Estado y clasificación",
  "Fayetteville, NC — Choose a map for directions": "Fayetteville, NC — Elige un mapa para llegar",
  "Get directions": "Cómo llegar",
  "Cancel": "Cancelar",
  "Open-box appliances.": "Electrodomésticos de caja abierta.",
  "Outlet prices.": "Precios de outlet.",
  "View details": "Ver detalles",
  "Our open-box appliances have never been used in a home. You may see a scratch or dent, but you won’t inherit years of wear. We’re an authorized GE Appliances AS-IS retailer.": "Nuestros electrodomésticos de caja abierta nunca se han usado en un hogar. Pueden tener rayones o abolladuras, pero no el desgaste de años de uso. Somos distribuidores autorizados de GE Appliances para la venta en el estado en que se encuentran (AS-IS).",
  "We also carry a limited selection of brand-new Whirlpool and GE models.": "También ofrecemos una selección limitada de modelos nuevos de Whirlpool, LG, GE y Midea.",
  "Warranty included": "Garantía incluida",
  "Extended warranty available": "Garantía extendida disponible",
  "Details": "Detalles",
  "Open-box, never used in a home.": "De caja abierta, sin uso en el hogar.",
  "Authorized GE Appliances AS-IS retailer": "Distribuidor autorizado de GE Appliances AS-IS",
  "Open-box GE models include a": "Los modelos GE de caja abierta incluyen",
  "1-year factory warranty backed by GE.": "1 año de garantía de fábrica respaldada por GE.",
  "Dents and scratches are excluded.": "Se excluyen abolladuras y rayones.",
  "100% INSPECTED": "100% INSPECCIONADO",
  "Store inventory": "Inventario en tienda",
  "Check availability by model number": "Consulta la disponibilidad por modelo",
  "Enter a model, e.g. GIE22": "Ingresa un modelo, p. ej., GIE22",
  "Search": "Buscar",
  "See all prices": "Ver precios",
  "Text for availability": "Consultar por SMS",
  "Stainless steel French-door refrigerator and range in a sunlit kitchen": "Refrigerador de puertas francesas y estufa de acero inoxidable en una cocina soleada",
  "How we check an open-box refrigerator": "Cómo revisamos un refrigerador de caja abierta",
  "Showroom starting prices": "Precios iniciales en tienda",
  "At least 40% off original retail": "Al menos un 40% de descuento sobre el precio original",
  "on open-box appliances, even those with no visible flaws. Savings vary by cosmetic condition.": "en electrodomésticos de caja abierta, incluso sin defectos visibles. El descuento varía según el estado estético.",
  "From": "Desde",
  "View inventory": "Ver inventario",
  "Text us": "Enviar SMS",
  "Washers & dryers": "Lavadoras y secadoras",
  "per new pair": "por el conjunto nuevo",
  "Our lowest-priced pair is brand new with factory warranties. Individual units are also available.": "El conjunto más económico es nuevo y tiene garantías de fábrica. También vendemos los equipos por separado.",
  "Text about set": "Consultar por el conjunto",
  "Electric ranges": "Estufas eléctricas",
  "Gas ranges": "Estufas de gas",
  "Microwave ovens": "Microondas",
  "View delivery fees": "Ver tarifas de entrega",
  "Check delivery and haul-away rates for your appliance.": "Consulta las tarifas de entrega y retiro del equipo anterior.",
  "Call 910-224-6282": "Llama al 910-224-6282",
  "Text for a quote": "Cotizar por SMS",
  "View available appliances": "Ver equipos disponibles",
  "Close inventory": "Cerrar inventario",
  "Filter by model or brand": "Filtrar por modelo o marca",
  "Search by model or brand": "Buscar por modelo o marca",
  "Laundry type": "Tipo de equipo",
  "All": "Todos",
  "Combos": "Combinados",
  "Sets": "Conjuntos",
  "Matching inventory": "Resultados",
  "Open-box discounts vary by condition. Text us for today’s price and photos.": "Los descuentos varían según el estado del equipo. Pide el precio de hoy y fotos por SMS.",
  "December Holiday & Christmas Sale": "Ofertas navideñas de diciembre",
  "Save over 70% on select refrigerators": "Ahorra más del 70% en refrigeradores seleccionados",
  "Open-box laundry": "Lavadoras y secadoras de caja abierta",
  "Take $50 off each individual washer or dryer. On select single washers, you can choose a free 3-year warranty upgrade instead of the discount. This is a promotional upgrade.": "Ahorra $50 por cada lavadora o secadora individual. En lavadoras individuales seleccionadas, puedes elegir una ampliación gratuita de la garantía a 3 años en lugar del descuento. Esta ampliación es promocional.",
  "Qualifying refrigerators": "Refrigeradores participantes",
  "Get $100 in store credit toward another item and 50% off an extended warranty plan. Two-door compact and top-freezer models are excluded.": "Recibe $100 de crédito en tienda para otro artículo y un 50% de descuento en un plan de garantía extendida. Se excluyen los modelos compactos de dos puertas y los de congelador superior.",
  "Hookup accessories": "Accesorios de conexión",
  "From stock to showroom": "Del almacén a la tienda",
  "Open-box appliances": "Electrodomésticos de caja abierta",
  "Why is it": "¿Por qué es de",
  "open-box?": "caja abierta?",
  "See how this refrigerator got a dent during delivery and what we check before it reaches our showroom.": "Descubre cómo se abolló este refrigerador durante la entrega y qué revisamos antes de exhibirlo.",
  "Scroll to explore": "Desliza para explorar",
  "Back to prices": "Volver a los precios",
  "The journey of an open-box refrigerator": "El recorrido de un refrigerador de caja abierta",
  "A delivery truck carries a boxed refrigerator past the windows of an appliance retailer.": "Un camión pasa frente a una tienda con un refrigerador embalado.",
  "Retailer delivery": "Entrega de la tienda",
  "Journey chapters": "Etapas del recorrido",
  "Holiday deals": "Ofertas navideñas",
  "Download the 3D journey": "Descargar recorrido 3D",
  "Shopping at Appliances 4 Less": "Comprar en Appliances 4 Less",
  "Function tested": "Funcionamiento comprobado",
  "We test every open-box appliance before it goes on display. It has never been used in a home.": "Probamos cada equipo de caja abierta antes de exhibirlo. Nunca se ha usado en un hogar.",
  "See the condition": "Revisa el estado",
  "Inspect cosmetic marks in person or": "Revisa los detalles estéticos en persona o",
  "read the grading guide": "consulta la guía de clasificación",
  "Warranty coverage": "Cobertura de la garantía",
  "GE includes a 1-year factory warranty. LG includes a 1-year limited store warranty. New Whirlpool appliances include a factory warranty.": "GE incluye 1 año de garantía de fábrica. LG incluye 1 año de garantía limitada de la tienda. Los equipos Whirlpool nuevos incluyen garantía de fábrica.",
  "Local delivery": "Entrega local",
  "Large refrigerators can be delivered within one week.": "Podemos entregar refrigeradores grandes en una semana.",
  "Current Floor Inventory": "Inventario en tienda",
  "Serialized inventory units in stock. Reserve online for a zero-down 24-hour showroom hold.": "Equipos disponibles por número de serie. Reserva en línea por 24 horas sin anticipo.",
  "Understanding Our Grading Scale": "Guía de clasificación",
  "All Appliances": "Todos los equipos",
  "All Appliances (": "Todos los equipos (",
  "Search model, brand, SKU...": "Buscar modelo, marca, SKU...",
  "Featured Deals": "Ofertas destacadas",
  "Highest Savings %": "Mayor descuento",
  "Price: Low to High": "Precio ascendente",
  "Price: High to Low": "Precio descendente",
  "Inventory Condition:": "Estado de los equipos:",
  "Certified Open Box / Scratch & Dent (All Units Functional)": "Caja abierta certificada / Rayones y abolladuras (todos funcionan)",
  "No Credit Needed Financing: Snap! Finance (In-Store Only)": "Financiamiento sin historial de crédito con Snap! Finance (solo en tienda)",
  "Apply at our showroom desk for Snap Finance lease-to-own. You need a": "Solicita en tienda un arrendamiento con opción a compra de Snap Finance. Necesitas",
  "steady monthly income of at least $750": "ingresos mensuales estables de al menos $750",
  ". Ask about the": ". Pregunta por la",
  "100-day early buyout option": "opción de compra anticipada en 100 días",
  ". Lease costs and fees may apply.": ". Pueden aplicarse cargos y costos de arrendamiento.",
  "Apply In-Store with Snap!": "Solicita Snap! en tienda",
  "Low Down Payment": "Anticipo bajo",
  "100-Day Early Buyout": "Compra anticipada en 100 días",
  "No Credit Needed": "Sin historial de crédito",
  "Visit Showroom to Apply": "Solicítalo en tienda",
  "Bring your photo ID and checking account information. Minimum steady income: $750/month for lease-to-own.": "Trae identificación con foto y datos de tu cuenta corriente. Ingreso mínimo estable para el arrendamiento con opción a compra: $750 al mes.",
  "Get Directions to Apply In Store": "Cómo llegar a la tienda",
  "Direct Walk-Ins Welcome": "Sin cita previa",
  "Visit Appliances 4 Less": "Visita Appliances 4 Less",
  "Visit the floor to see the finish, measure the fit and inspect the cosmetic marks on the appliance you choose. Our team can help arrange pickup or local delivery.": "Ven a ver el acabado, tomar medidas y revisar los detalles estéticos del equipo que elijas. Te ayudamos a coordinar la recogida o la entrega local.",
  "Showroom Address": "Dirección",
  "➔ Tap to open in Google Maps": "➔ Abrir en Google Maps",
  "Operating Hours": "Horario",
  "Monday – Saturday: 10:00 AM – 7:00 PM": "Lunes a sábado de 10:00 a. m. a 7:00 p. m.",
  "Sunday: 11:00 AM – 7:00 PM": "Domingo de 11:00 a. m. a 7:00 p. m.",
  "Call or Text Our Specialists": "Llámanos o envíanos un SMS",
  "Phone:": "Teléfono:",
  "Open Navigation in Google Maps": "Cómo llegar con Google Maps",
  "Check before you drive": "Consulta antes de venir",
  "Text us the appliance you need, the dimensions of your space and your budget. We’ll check what’s on the showroom floor before you make the trip.": "Envíanos un SMS con el equipo que necesitas, las medidas del espacio y tu presupuesto. Revisaremos las existencias antes de que vengas.",
  "Text to check availability": "Consultar disponibilidad por SMS",
  "Delivery & installation": "Entrega e instalación",
  "Base delivery covers addresses within 20 miles of Appliances 4 Less – Fayetteville, 3621 Sycamore Dairy Rd, Fayetteville, NC 28303.": "La tarifa básica cubre direcciones en un radio de 20 millas de Appliances 4 Less – Fayetteville, 3621 Sycamore Dairy Rd, Fayetteville, NC 28303.",
  "Delivery and old appliance removal": "Entrega y retiro del equipo anterior",
  "Appliance": "Equipo",
  "Base delivery": "Entrega básica",
  "Haul away": "Retiro",
  "Refrigerator": "Refrigerador",
  "Washer": "Lavadora",
  "Dryer": "Secadora",
  "Range (electric or gas)": "Estufa (eléctrica o de gas)",
  "Dishwasher": "Lavavajillas",
  "Freezer": "Congelador",
  "Additional delivery fees": "Cargos adicionales de entrega",
  "Beyond 20 miles": "A más de 20 millas",
  "· $3 per additional mile": "· $3 por milla adicional",
  "Additional appliances": "Equipos adicionales",
  "· $25 for each extra item on the same order": "· $25 por cada equipo adicional del mismo pedido",
  "Upstairs delivery": "Entrega en pisos superiores",
  "· $50 per floor for all items": "· $50 por piso por todo el pedido",
  "Installation": "Instalación",
  "Call (910) 224-6282 for a delivery quote": "Llama al (910) 224-6282 para cotizar la entrega",
  "Help & Transparency": "Ayuda y transparencia",
  "Frequently Asked Questions": "Preguntas frecuentes",
  "How do I get a price for a specific appliance?": "¿Cómo consulto el precio de un equipo específico?",
  "Call or text": "Llama o envía un SMS al",
  "with the type of appliance and size you need. Our showroom team can check current availability and pricing.": "con el tipo de equipo y las medidas que necesitas. Podemos confirmar la disponibilidad y el precio actual.",
  "Why choose open-box over used?": "¿Por qué elegir un equipo de caja abierta en vez de uno usado?",
  "With open-box appliances, you can inspect the cosmetic marks before you buy. You also know the machine has no previous household use or wear from years of laundry cycles.": "Puedes revisar las marcas antes de comprar. El equipo nunca se ha usado en un hogar ni tiene el desgaste de años de ciclos de lavado.",
  "Suppose your washer stops draining. If the cause is a covered defect, your warranty may pay for parts and repair labor. If you’re comparing an exchange-only offer, ask who pays to move the old machine out, deliver the replacement and reconnect it.": "Si tu lavadora deja de drenar por un defecto cubierto, la garantía podría pagar las piezas y la mano de obra. Si comparas una oferta que solo incluye cambios, pregunta quién paga el retiro, la entrega y la conexión del reemplazo.",
  "Ask us to walk you through the written warranty for your model before you buy. Not every repair or service charge is covered.": "Pide que revisemos contigo la garantía escrita de tu modelo antes de comprar. Algunas reparaciones y cargos de servicio quedan excluidos.",
  "What warranty comes with my appliance?": "¿Qué garantía incluye mi equipo?",
  "First 7 Days:": "Primeros 7 días:",
  "Every unit is covered directly by our showroom with our 7-Day In-Store Guarantee.": "La tienda cubre directamente cada equipo con nuestra garantía de 7 días.",
  "Warranty coverage by brand": "Garantía por marca",
  "Our open-box GE appliances come with a 1-year factory warranty from GE Appliances.": "Los equipos GE de caja abierta incluyen 1 año de garantía de fábrica de GE Appliances.",
  "LG appliances:": "Equipos LG:",
  "We provide a 1-year limited store warranty. Ask us which repairs and costs are covered before you buy.": "Ofrecemos una garantía limitada de la tienda de 1 año. Pregunta qué reparaciones y costos cubre antes de comprar.",
  "New Whirlpool appliances:": "Equipos Whirlpool nuevos:",
  "Each appliance comes with a Whirlpool limited factory warranty. Coverage and exclusions depend on the model.": "Cada equipo incluye una garantía limitada de fábrica de Whirlpool. La cobertura y las exclusiones dependen del modelo.",
  "How does Snap Financing work? Can I do it online?": "¿Cómo funciona Snap Finance? ¿Puedo solicitarlo en línea?",
  "Apply in person at our showroom. Snap Finance lease-to-own requires": "Solicítalo en persona en la tienda. El arrendamiento con opción a compra de Snap Finance requiere",
  "at least $750 in steady monthly income": "ingresos estables de al menos $750 al mes",
  ". Approval is not guaranteed. If your agreement includes the 100-day early buyout option, make all scheduled payments on time and complete the buyout by the deadline. Check your agreement for the exact amount and any fees.": ". La aprobación no está garantizada. Si tu contrato incluye la opción de compra anticipada en 100 días, realiza todos los pagos programados a tiempo y completa la compra antes del vencimiento. Consulta el monto exacto y los cargos en tu contrato.",
  "Do you offer delivery, installation, and hookup accessories?": "¿Ofrecen entrega, instalación y accesorios de conexión?",
  "Large refrigerators can be delivered within one week. Check our": "Podemos entregar refrigeradores grandes en una semana. Consulta nuestras",
  "delivery fees, haul-away rates and installation rules": "tarifas de entrega y retiro y condiciones de instalación",
  "or call the showroom for a quote.": "o llama para pedir una cotización.",
  "A4L Inspection Disclosure": "Información sobre la inspección de A4L",
  "Appliance Condition Standard": "Estado de los electrodomésticos",
  "We offer verified major-brand appliances sourced through official liquidations, excess retail stock, and packaging-distressed freight inventory. Every appliance is 100% mechanically functional and bench-tested.": "Ofrecemos equipos verificados de marcas reconocidas provenientes de liquidaciones oficiales, excedentes y envíos con embalaje dañado. Todos se prueban en banco y funcionan al 100%.",
  "Open Box / Scratch & Dent": "Caja abierta / Rayones y abolladuras",
  "Units may show minor cosmetic blemishes, superficial scuffs, or shallow dings on the sides/rear from packaging and transport. The front panels are clean, and internal performance is 100% factory sound.": "El embalaje y el transporte pueden dejar pequeñas marcas, roces o abolladuras en los laterales o la parte trasera. Los paneles frontales están limpios y el funcionamiento interno cumple con las especificaciones de fábrica.",
  "Back to the showroom": "Volver a la tienda",
  "Zero-Down Online Hold": "Reserva en línea sin anticipo",
  "Reserve Appliance": "Reservar equipo",
  "Lock this unit's serial number for 24 hours.": "Aparta este número de serie por 24 horas.",
  "Your Full Name": "Nombre completo",
  "Mobile Phone (For 24-Hr Hold SMS Voucher)": "Celular para recibir la reserva de 24 horas por SMS",
  "No credit card required.": "No se requiere tarjeta de crédito.",
  "Locks in your unit + applicable December holiday offers for 24 hours.": "Aparta tu equipo y las ofertas de diciembre aplicables por 24 horas.",
  "Confirm Free 24-Hour Hold": "Confirmar reserva gratuita de 24 horas",
  "Action completed successfully!": "¡Listo!",
  "Call for a price": "Consultar precio por teléfono",
  "Appliances 4 Less Fayetteville carries brand-new Whirlpool, LG, GE and Midea appliances, plus open-box, overstock and scratch & dent appliances.": "Appliances 4 Less Fayetteville ofrece equipos nuevos Whirlpool, LG, GE y Midea, de caja abierta, de excedentes y con rayones o abolladuras.",
  "Direct Line:": "Línea directa:",
  "Quick Categories": "Categorías",
  "December holiday deals": "Ofertas de diciembre",
  "Financing & Protection": "Financiamiento y protección",
  "Snap! Finance (In-Store)": "Snap! Finance (en tienda)",
  "7-Day In-Store Guarantee": "Garantía de tienda de 7 días",
  "Showroom Hours": "Horario",
  "Monday – Saturday:": "Lunes a sábado:",
  "Sunday:": "Domingo:",
  "© 2026 Appliances 4 Less (Fayetteville). All Rights Reserved.": "© 2026 Appliances 4 Less (Fayetteville). Todos los derechos reservados.",
  "3621 Sycamore Dairy Rd, Fayetteville NC, 28303 | Phone: 910-224-6282": "3621 Sycamore Dairy Rd, Fayetteville NC, 28303 · Tel. 910-224-6282",
  "Showroom check-in | Appliances 4 Less Fayetteville": "Registro en tienda – Appliances 4 Less Fayetteville",
  "Showroom / Practice only": "Tienda / Solo práctica",
  "In-store check-in": "Registro en tienda",
  "Ask your sales associate to open a practice quote. Use fictional details only.": "Pide al vendedor que abra una cotización de práctica. Usa solo datos ficticios.",
  "On your phone": "Desde tu teléfono",
  "Use your camera to scan the QR code on the sales desk. Open the link to review your items and fees.": "Escanea el código QR del mostrador con la cámara. Abre el enlace para revisar los equipos y cargos.",
  "On the store iPad": "En el iPad de la tienda",
  "Use the checkout screen provided by your associate. Enter the six-digit code there.": "Usa la pantalla que te indique el vendedor. Ingresa allí el código de seis dígitos.",
  "Review your quote": "Revisa tu cotización",
  "Contact": "Contacto",
  "Practice only. Use fictional details. No payment or order will be placed.": "Solo práctica. Usa datos ficticios. No se realizará ningún pago ni pedido.",
  "Fill sample details": "Usar datos de ejemplo",
  "Full name": "Nombre completo",
  "Phone number": "Teléfono",
  "Email (optional)": "Correo electrónico (opcional)",
  "Delivery address": "Dirección de entrega",
  "Street and apartment": "Calle y apartamento",
  "City": "Ciudad",
  "State": "Estado",
  "ZIP code": "Código postal",
  "Access notes (optional)": "Notas de acceso (opcional)",
  "Practice acknowledgment": "Confirmación de práctica",
  "I reviewed the quote and the practice terms.": "Revisé la cotización y las condiciones de práctica.",
  "Type your full name to sign": "Escribe tu nombre completo para firmar",
  "Only the sales desk can read your encrypted reply. Ask staff to confirm receipt. This form clears after two minutes of inactivity.": "Solo el personal de ventas puede leer tu respuesta cifrada. Pide que confirmen la recepción. El formulario se borra tras dos minutos de inactividad.",
  "Send to sales desk": "Enviar al mostrador",
  "Clear & exit": "Borrar y salir",
  "Return to check-in": "Volver al registro",
  "View inventory for Refrigerators": "Ver inventario de Refrigeradores",
  "Text about Refrigerators": "Consultar por SMS sobre Refrigeradores",
  "View inventory for Washers & dryers": "Ver inventario de Lavadoras y secadoras",
  "Text about Washers & dryers": "Consultar por SMS sobre Lavadoras y secadoras",
  "View inventory for WashTowers": "Ver inventario de WashTowers",
  "Text about WashTowers": "Consultar por SMS sobre WashTowers",
  "View inventory for Dishwashers": "Ver inventario de Lavavajillas",
  "Text about Dishwashers": "Consultar por SMS sobre Lavavajillas",
  "View inventory for Electric ranges": "Ver inventario de Estufas eléctricas",
  "Text about Electric ranges": "Consultar por SMS sobre Estufas eléctricas",
  "View inventory for Gas ranges": "Ver inventario de Estufas de gas",
  "Text about Gas ranges": "Consultar por SMS sobre Estufas de gas",
  "View inventory for Microwave ovens": "Ver inventario de Microondas",
  "Text about Microwave ovens": "Consultar por SMS sobre Microondas",
  "Chapter 1, Retail": "Etapa 1, Tienda",
  "Retail": "Tienda",
  "Chapter 2, Impact": "Etapa 2, Golpe",
  "Impact": "Golpe",
  "Chapter 3, Grading": "Etapa 3, Clasificación",
  "Grading": "Estado",
  "Chapter 4, Loading": "Etapa 4, Carga",
  "Loading": "Carga",
  "Chapter 5, Transit": "Etapa 5, Traslado",
  "Transit": "Traslado",
  "Chapter 6, Testing": "Etapa 6, Pruebas",
  "Testing": "Pruebas",
  "Chapter 7, Showroom": "Etapa 7, Exhibición",
  "Showroom": "Exhibición",
  "A dent at": "Una abolladura",
  "the dock.": "en el muelle.",
  "Retailer unloading bay": "Zona de descarga",
  "During unloading, the right side of the carton catches a dock guard. The packaging buckles where it hits.": "Al descargar, la caja golpea el protector del muelle por la derecha y se hunde.",
  "The corner of the boxed refrigerator meets the dock guard.": "La esquina de la caja choca con el protector.",
  "Opened and": "Apertura y",
  "graded.": "clasificación.",
  "Retailer stockroom": "Almacén de la tienda",
  "Under the carton is a dent in the steel side panel. The retailer records the condition and returns the refrigerator to stock as open-box.": "Hay una abolladura en el panel lateral de acero. La tienda registra el daño y clasifica el equipo como de caja abierta.",
  "The carton opens to reveal a dent on the side of the refrigerator.": "Al abrir la caja se ve la abolladura lateral.",
  "Into the": "Carga en el",
  "trailer.": "remolque.",
  "Freight pickup": "Recogida de carga",
  "A freight truck backs up to the dock. Its side curtain lifts and the pallet jack rolls the tagged refrigerator aboard.": "El camión retrocede hasta el muelle. Se levanta la lona lateral y una transpaleta sube el refrigerador etiquetado.",
  "The tagged refrigerator is loaded through the open side of the trailer.": "El equipo entra por el lateral del remolque.",
  "Arriving in": "Llegada a",
  "Look for our blue and white sign next to Carlton Hubbard Photography, across from McDonald’s. The truck heads around back to our warehouse for testing.": "Busca el letrero azul y blanco junto a Carlton Hubbard Photography, frente a McDonald’s. El camión va al almacén de atrás para las pruebas.",
  "An Appliances 4 Less truck passes the showroom and neighboring photography studio on Sycamore Dairy Road.": "El camión pasa frente a la tienda y el estudio de fotografía.",
  "Every check": "Debe pasar",
  "must pass.": "cada prueba.",
  "Appliances 4 Less test bench": "Banco de pruebas de Appliances 4 Less",
  "We check power, controls and cooling. The bench displays PASS only after all three function tests succeed.": "Revisamos la alimentación eléctrica, los controles y la refrigeración. Solo aparece PASS si supera las tres pruebas.",
  "The refrigerator sits beside the test bench with three completed checks.": "El refrigerador junto a las tres pruebas completadas.",
  "Ready for": "Listo para",
  "your home.": "tu hogar.",
  "Fayetteville showroom": "Tienda de Fayetteville",
  "Once it passes every function check, the refrigerator moves to our showroom. Call or text us for available models and today’s prices.": "Tras pasar las pruebas, el refrigerador llega a la tienda. Llámanos o envíanos un SMS para consultar modelos y precios.",
  "The inspected refrigerator is on the left of a long showroom aisle lined with refrigerators and laundry machines.": "El refrigerador revisado está a la izquierda del pasillo de equipos.",
  "Washer & dryer set": "Conjunto de lavadora y secadora",
  "Open-box · 40% off or more": "Caja abierta · 40% de descuento o más",
  "1-year GE factory warranty": "1 año de garantía de fábrica de GE",
  "1-year limited store warranty": "1 año de garantía limitada de la tienda",
  "Factory warranty on both machines": "Garantía de fábrica en ambos equipos",
  "Factory warranty": "Garantía de fábrica",
  "View dryer photos": "Ver fotos de la secadora",
  "View manufacturer photos": "Ver fotos del fabricante",
  "Manufacturer photo of dryer only.": "Foto del fabricante de la secadora únicamente.",
  "Stock photo. Actual condition may vary.": "Foto de referencia. El estado real puede variar.",
  "Manufacturer photo.": "Foto del fabricante.",
  "Text for the set price & photos": "Pedir precio y fotos del conjunto por SMS",
  "Text for price & actual photos": "Pedir precio y fotos reales por SMS",
  "Enter at least two letters or numbers.": "Ingresa al menos dos letras o números.",
  "Checking inventory…": "Consultando inventario…",
  "Inventory unavailable. Please contact the store.": "Inventario no disponible. Contacta a la tienda.",
  "Text us about availability": "Consultar disponibilidad por SMS",
  "Inventory unavailable": "Inventario no disponible",
  "We couldn’t load the inventory list.": "No se pudo cargar el inventario.",
  "Try again": "Reintentar",
  "No matching models in this category.": "No hay coincidencias en esta categoría.",
  "No models in this category on the latest list. Ask us about new arrivals.": "No hay modelos en esta categoría. Pregunta por los recién llegados.",
  "Clear search": "Borrar búsqueda",
  "Brand New": "Nuevo",
  "Electric Range": "Estufa eléctrica",
  "Gas Range": "Estufa de gas",
  "Microwave": "Microondas",
  "Washer/Dryer": "Lavadora/secadora",
  "30\" slide-in gas range": "Estufa de gas empotrable de 30\"",
  "30\" slide-in electric range": "Estufa eléctrica empotrable de 30\"",
  "30\" freestanding gas range": "Estufa de gas independiente de 30\"",
  "3.8 cu. ft. washer (WTW4816TW) + 7.0 cu. ft. AutoDry electric dryer (WED4815EW). Both white. Also sold separately.": "Lavadora de 3.8 pies cúbicos (WTW4816TW) y secadora eléctrica AutoDry de 7.0 pies cúbicos (WED4815EW). Ambas blancas. También se venden por separado.",
  "Delivery": "Entrega",
  "Haul-away": "Retiro",
  "Showroom pickup": "Recogida en tienda",
  "Before tax": "Antes de impuestos",
  "Session cleared": "Sesión borrada",
  "Ask your sales associate for a new link if needed.": "Pide otro enlace al vendedor si lo necesitas.",
  "Link unavailable": "Enlace no disponible",
  "This link may have expired or already received a reply. Check with the sales desk.": "El enlace puede haber vencido o ya se recibió una respuesta. Consulta al vendedor.",
  "Unable to open quote": "No se pudo abrir la cotización",
  "Check your connection and ask staff to confirm your link. Do not enter personal details.": "Revisa tu conexión y pide que confirmen el enlace. No ingreses datos personales.",
  "Reply sent": "Respuesta enviada",
  "Your details were cleared from this screen. Ask the associate to confirm receipt. No payment was taken.": "Los datos se borraron de esta pantalla. Pide confirmación al vendedor. No se realizó ningún pago.",
  "Link closed": "Enlace cerrado",
  "Check with your sales associate before trying again.": "Consulta al vendedor antes de volver a intentarlo.",
  "Checking your quote…": "Verificando la cotización…",
  "Check the full name, matching signature, 10-digit phone number and address.": "Revisa el nombre completo, la firma, el teléfono de 10 dígitos y la dirección. La firma debe coincidir con el nombre.",
  "Receipt not confirmed. Retry this same reply or ask the sales desk.": "Recepción sin confirmar. Reenvía la misma respuesta o consulta al vendedor.",
  "Retry encrypted reply": "Reenviar respuesta cifrada"
};

const button = document.querySelector('.language');
const url = new URL(location.href);
let language = url.searchParams.get('lang');
try { language ||= localStorage.getItem('a4l-language'); } catch {}
let spanish = language === 'es';
const originals = new WeakMap();

function translate(text) {
    const key = text.trim().replace(/\s+/g,' ');
    if (Object.hasOwn(messages,key)) return text.replace(text.trim(),messages[key]);
    const units = key.match(/^(.+) · (\d+) units$/);
    if (units) return translate(units[1]) + ' · ' + units[2] + ' unidades';
    return text.replace(/^Reference price /,'Precio de referencia ')
        .replace(/^Open manufacturer image for /,'Ver imagen del fabricante de ')
        .replace(/^Text us about /,'Consultar por SMS sobre ')
        .replace(/^(\d+) listing(s?)\b/,(_,n,s)=>n+(s?' resultados':' resultado'))
        .replace(' · Updated ',' · Actualizado el ')
        .replace(/ in stock( on )?/,(m,date)=>' en existencia'+(date?' el ':''))
        .replace('. Confirm before visiting.','. Confirma antes de venir.')
        .replace('No match on the inventory list on ','Sin coincidencias en el inventario del ').replace('No match on the inventory list','Sin coincidencias en el inventario')
        .replace('. Ask about new arrivals.','. Pregunta por los recién llegados.')
        .replace(' · Complete by ',' · Completa antes de las ');
}

function render(node) {
    if (node.nodeType === 3 || node.nodeType === 2) {
        const current = node.nodeValue;
        const saved = originals.get(node);
        const source = saved?.output === current ? saved.source : current;
        const output = spanish ? translate(source) : source;
        if (current !== output) {
            originals.set(node,{source,output});
            node.nodeValue = output;
        }
        return;
    }
    if (node.nodeType !== 1 || node.matches('script,style,noscript,.language,#policy')) return;
    for (const name of ['aria-label','placeholder','alt','title']) {
        if (node.hasAttribute(name)) render(node.getAttributeNode(name));
    }
    node.childNodes.forEach(render);
}

function update() {
    document.documentElement.lang = spanish ? 'es' : 'en';
    button.textContent = spanish ? 'English' : 'Español';
    button.lang = spanish ? 'en' : 'es';
    render(document.documentElement);
    window.dispatchEvent(new Event('resize'));
}
button.addEventListener('click',()=>{
    spanish = !spanish;
    const lang = spanish ? 'es' : 'en';
    try { localStorage.setItem('a4l-language',lang); } catch {}
    if (document.querySelector('#store-heading')) {
        const here = new URL(location.href);
        here.searchParams.set('lang',lang);
        location.replace(here);
    } else update(); // Preserve in-progress encrypted check-ins.
});
const copy = document.querySelector('#copy-address');
if (copy) {
    const picker = document.querySelector('#map-picker');
    const address = picker.querySelector('p');
    picker.addEventListener('toggle', () => { copy.textContent = 'Copy address'; });
    copy.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(address.innerText.trim().replace(/\n+/g, ', '));
            copy.textContent = 'Address copied';
        } catch {
            window.getSelection()?.selectAllChildren(address);
            copy.textContent = 'Press and hold the address to copy';
        }
    });
}
update();
new MutationObserver(records=>{
    for (const record of records) {
        if (record.target.parentElement?.closest('script,style,.language,#policy')) continue;
        if (record.type === 'characterData') render(record.target);
        else if (record.type === 'attributes') {
            const attr = record.target.getAttributeNode(record.attributeName);
            if (attr) render(attr);
        } else record.addedNodes.forEach(render);
    }
}).observe(document.body,{subtree:true,childList:true,characterData:true,attributeFilter:['aria-label','alt','placeholder']});

if (spanish) for (const link of document.querySelectorAll('a[href^="sms:"][href*="body="]')) {
    const sms = new URL(link.href);
    const original = sms.searchParams.get('body');
    const category = link.closest('[data-stock-type]')?.querySelector('h3')?.textContent;
    const price = original.match(/\$[\d,]+/)?.[0];
    const message = !category
        ? '¡Hola! ¿Me pueden ayudar a consultar disponibilidad y precios?'
        : original.includes('WTW4816TW')
        ? '¡Hola! ¿Tienen disponible el conjunto nuevo WTW4816TW y WED4815EW?'
        : '¡Hola! ¿Qué modelos de '+category.toLowerCase()+(price?' desde '+price:'')+' tienen disponibles hoy?';
    link.href = link.href.split('?')[0]+'?body='+encodeURIComponent(message);
}
})();
