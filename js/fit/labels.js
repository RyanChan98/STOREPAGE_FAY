export const es=document.documentElement.lang==='es';
export const t=(en,spanish)=>es?spanish:en;
export const types=['Refrigerator','Washer','Dryer','Dishwasher','Range','WashTower','Washer/Dryer','Microwave','Laundry Pedestal','Ice Maker Kit'];
export const labels={
    hinges:'Does the cabinet cover the front hinges?|¿El gabinete cubre las bisagras delanteras?',
    elbows:'90° elbow hoses?|¿Mangueras con codo de 90°?',level:'Leveling leg height|Altura de patas niveladoras',
    pair:'Dryer and stacking kit compatibility|Compatibilidad de secadora y kit de apilado',
    Refrigerator:'Refrigerator|Refrigerador', Washer:'Washer|Lavadora', Dryer:'Dryer|Secadora',
    Dishwasher:'Dishwasher|Lavavajillas', Range:'Range|Estufa', WashTower:'WashTower|WashTower',
    'Washer/Dryer':'Washer/dryer combo|Lavasecadora', Microwave:'Microwave|Microondas',
    'Laundry Pedestal':'Laundry pedestal|Pedestal de lavandería', 'Ice Maker Kit':'Ice maker kit|Kit de hielo',
    size:'Will It Fit?|¿Cabe en mi espacio?',replace:'Replace My Appliance|Reemplazar mi electrodoméstico',
    path:'Check delivery path|Revisar ruta de entrega',browse:'Browse Inventory|Ver inventario',
    type:'Appliance type|Tipo de aparato', width:'Available width|Ancho disponible',height:'Available height|Altura disponible',
    depth:'Maximum depth|Fondo máximo',budget:'Budget ($)|Presupuesto ($)',brand:'Preferred brand|Marca preferida',
    cabinet:'Cabinet depth|Fondo del gabinete',counter_depth:'Counter depth|A ras de la encimera',
    door_style:'Door style|Tipo de puerta',swing:'Depth with door open 90°|Fondo con puerta a 90°',
    spread:'Width with door open 90°|Ancho con puerta a 90°',wall:'Wall clearance|Espacio junto a pared',
    water_connection:'Water connection|Conexión de agua',load:'Loading style|Tipo de carga',
    lid:'Height with lid open|Altura con tapa abierta',stackable:'Stackable|Apilable',
    fuel_type:'Fuel|Energía',vent_type:'Venting|Ventilación',vent:'Vent clearance|Espacio para ducto',
    style:'Installation|Instalación',door:'Front door width|Ancho de entrada',high:'Front door height|Altura de entrada',
    hall:'Hallway width|Ancho del pasillo',narrow:'Other narrowest opening|Otro paso más estrecho',
    turns:'Stairs or tight turns?|¿Escaleras o giros cerrados?',yes:'Yes|Sí',no:'Does Not Fit|No cabe',
    'french door':'French door|Puerta francesa','side by side':'Side by side|Puertas verticales',
    'top freezer':'Top freezer|Congelador superior','bottom freezer':'Bottom freezer|Congelador inferior',
    'front load':'Front load|Carga frontal','top load':'Top load|Carga superior',gas:'Gas|Gas',electric:'Electric|Eléctrica',
    vented:'Vented|Con ducto',ventless:'Ventless|Sin ducto',freestanding:'Freestanding|Independiente','slide-in':'Slide-in|Deslizable',
    fits:'Fits Provided Measurements|Cumple las medidas indicadas',partial:'Partial Match|Coincidencia parcial',
    tight:'Tight Fit — Verify Clearance|Ajuste justo — verifica el espacio',verify:'Needs Verification|Requiere verificación',
    straight:'Likely Fits Through Straight Opening|Probablemente pasa en línea recta',
    handles:'Handle Removal May Be Required|Puede requerir quitar las manijas',
    doors:'Door Removal May Be Required|Puede requerir quitar las puertas',
    team:'Delivery Team Verification Required|Debe verificarlo el equipo de entrega',
    blocked:'Insufficient Clearance|Espacio insuficiente',model:'Model number|Número de modelo',
    installation:'Installation requirements|Requisitos de instalación',best:'Best Fit|Mejor ajuste',
    price:'Lowest Price|Precio más bajo',capacity:'Largest Capacity|Mayor capacidad',
    view:'Show|Mostrar',all:'Include non-matches|Incluir incompatibles',possible:'Possible matches|Posibles coincidencias',
    pending:'Only unverified|Solo sin verificar',sort:'Sort by|Ordenar por',profile:'Saved space|Espacio guardado',
    lock:'Lock Measurements|Fijar medidas',unlock:'Unlock|Desbloquear',clear:'Clear|Borrar',edit:'Edit|Editar',
    copy:'Copy link|Copiar enlace',share:'Share|Compartir',email:'Email|Correo',text:'Text store|Mensaje a la tienda',
    save:'Save as|Guardar como',rename:'Rename|Renombrar',remove:'Delete|Eliminar',close:'Close|Cerrar',
    pathModel:'Delivery model|Modelo para entrega',lookup:'Find replacements|Buscar reemplazos'
};
export const label=k=>labels[k]?.split?.('|')[Number(es)]??k;
const stack=['stackable'],dryer=['fuel_type','vent_type',...stack,'vent'];
export const extra={Refrigerator:['hinges','cabinet','counter_depth','door_style','swing','spread','wall','water_connection'],
    Washer:['load','lid','elbows',...stack],Dryer:dryer,Range:['fuel_type','style'],WashTower:dryer.filter(x=>x!=='stackable'),
    'Washer/Dryer':['vent_type','vent','elbows']};
const binary=['yes','no'];
export const choices={type:types,hinges:binary,elbows:binary,brand:['GE','LG'],counter_depth:binary,water_connection:binary,stackable:binary,turns:binary,
    door_style:['french door','side by side','top freezer','bottom freezer'],load:['top load','front load'],
    fuel_type:['gas','electric'],vent_type:['vented','ventless'],style:['freestanding','slide-in'],
    view:['possible','pending','all'],sort:['best','price','capacity']};
