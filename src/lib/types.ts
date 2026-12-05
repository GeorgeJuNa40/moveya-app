// Tipos del dominio Move yA (espejo del esquema Prisma, versión front del MVP).

// STUDIO_ADMIN = dueño/super-admin (ve todas las sucursales, factura, crea sedes).
// BRANCH_ADMIN = gerente de una sucursal (ve/administra solo su sede).
// OPERATOR = empleado/recepción: opera el negocio (miembros, calendario, clases,
// paquetes, tienda) con acceso LIMITADO; no ve reportes, configuración,
// suscripción ni datos sensibles del negocio.
// PROVIDER = proveedor de un servicio (nutriólogo/kinesiólogo/convenio) con login
// propio: ve y gestiona SOLO las citas de su servicio; no ve datos de miembros.
export type Role = 'STUDIO_ADMIN' | 'BRANCH_ADMIN' | 'OPERATOR' | 'PROVIDER' | 'COACH' | 'STUDENT';

export type SubscriptionStatus = 'ACTIVE' | 'PAST_DUE' | 'CANCELED' | 'TRIALING';

export type PlanId = 'inicio' | 'pro' | 'premium';

export type BookingStatus = 'RESERVED' | 'ATTENDED' | 'CANCELED' | 'NO_SHOW' | 'WAITLIST';

export type CoachStatus = 'APPROVED' | 'PENDING' | 'DENIED';

export type PaymentMethod = 'cash' | 'card' | 'transfer' | 'paypal';

export type MembershipState = 'active' | 'expiring' | 'expired' | 'none';

// Página informativa pública (opcional): la llena el estudio si quiere, con la
// info que decida compartir (clases, horarios, etc.). Todos los campos son
// opcionales; los vacíos no se muestran.
export interface StudioInfoPage {
  enabled?: boolean; // el estudio la publica (activa su link/QR)
  headline?: string; // título o frase principal
  about?: string; // descripción libre del estudio
  schedule?: string; // clases y horarios (texto libre)
  hours?: string; // horario de atención
  contact?: string; // teléfono, redes, ubicación (texto libre)
  flyerUrl?: string; // imagen/flyer opcional (subida como archivo)
}

export interface Branding {
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  textColor?: string; // color del TEXTO (independiente del acento); si falta, usa el acento
  fontFamily: string;
  logoText: string;
  logoUrl?: string; // logo del estudio (imagen subida), visible para todos
  logoShape?: 'rounded' | 'circle'; // forma del logo: cuadrado redondeado (def.) o círculo
  goalStarReward?: number; // estrellas que gana el alumno al cumplir una meta (def. 5)
  heroPhotoUrl?: string;
  country?: string; // ISO del país del estudio (ej. MX), derivado del registro
  currencyCode?: string; // moneda local del estudio (ej. MXN); default USD
  promoText?: string; // "promoción del momento": texto libre que el estudio edita y se muestra al alumno (2x1, descuento, etc.)
  cancellationPolicy?: string; // política de cancelación (la ve el alumno)
  studioPolicies?: string; // reglas y políticas del negocio (las ve el alumno en su panel)
  storeForMembers?: boolean; // muestra la tienda a alumnos y coaches (def. true si hay productos)
  storeCheckout?: 'request' | 'online' | 'both'; // cómo compran: apartar / en línea / ambos (def. request)
  requirePlanAll?: boolean; // exige plan activo a TODOS los miembros (no solo a los nuevos)
  cancellationHours?: number; // horas mínimas de anticipación para cancelar (candado)
  noShowPenaltyUsd?: number; // cargo (adeudo) por no asistir sin cancelar (0/omitido = sin penalización)
  bookingCutoffMinutes?: number; // minutos antes de la clase en que se cierran las reservas
  infoPage?: StudioInfoPage; // página informativa pública (opcional, la llena el estudio)
  // Control de acceso (gimnasio/mixto): cómo se registra la entrada.
  //  - 'member_qr' (def.): QR fijo en recepción, el miembro lo escanea con su app.
  //  - 'staff_qr': el miembro muestra su QR y el staff lo escanea.
  //  - 'manual': el staff marca la entrada a mano desde una lista.
  checkinMode?: 'member_qr' | 'staff_qr' | 'manual';
}

// Servicio opcional editable por el estudio (Nutrición, Kinesiología, etc.).
export interface OptionalService {
  id: string;
  name: string;
  description: string;
  whatsapp?: string; // WhatsApp del proveedor del servicio (a quién contactar)
  enabled: boolean;
  custom: boolean; // los custom se pueden eliminar
  // Agenda + comisión (fase 1a). El alumno paga DIRECTO al proveedor; el estudio
  // solo lleva el control de las citas y cobra su comisión.
  bookable?: boolean;                        // permite "Agendar consulta" (si no, solo WhatsApp)
  price?: number;                            // lo que cobra el proveedor (informativo para el alumno)
  commissionType?: 'fixed' | 'percent';      // comisión fija ($) o porcentaje (%)
  commissionValue?: number;                  // monto fijo o % según commissionType
  // Disponibilidad (fase 1b/auto-agenda). El estudio define los días y el horario
  // de atención y el alumno elige un hueco libre directo.
  availDays?: number[];                      // días de la semana disponibles (0=Dom … 6=Sáb)
  availFrom?: string;                        // hora de inicio 'HH:MM' (ej. '10:00')
  availTo?: string;                          // hora de fin 'HH:MM' (ej. '14:00')
  slotMinutes?: number;                      // duración de cada cita en minutos (default 60)
}

// Estado de una cita/consulta de servicio.
export type AppointmentStatus = 'requested' | 'scheduled' | 'done' | 'cancelled';

// Cita de un servicio opcional (nutriólogo, kinesiólogo, convenio...).
export interface ServiceAppointment {
  id: string;
  studioId: string;
  serviceId: string;
  serviceName: string;
  userId: string;
  userName?: string;
  preferredAt?: string;   // fecha sugerida por el alumno (ISO)
  scheduledFor?: string;  // fecha confirmada por el admin (ISO)
  status: AppointmentStatus;
  commissionUsd: number;  // comisión que cobra el estudio
  commissionPaid: boolean;
  note?: string;
  createdAt: string;
}

// Plantilla de mensaje del bot de WhatsApp, editable por el estudio.
export interface WhatsappTemplate {
  id: string;
  label: string;
  text: string;
}

export interface WhatsappConfig {
  number: string; // número del estudio (formato internacional, sin +)
  botEnabled: boolean; // interruptor del estudio: prende/apaga su bot
  // aiActive lo controla la PLATAFORMA (no el estudio). Si está apagado, el bot
  // responde en "modo básico" (reglas, gratis). Se enciende cuando el estudio
  // contrata el servicio del bot con IA — así las pruebas no generan costo.
  aiActive?: boolean;
  templates: WhatsappTemplate[];
  knowledge: string[]; // retro/base de conocimiento para que el bot responda
  // Conexión oficial vía Embedded Signup de Meta (el estudio conecta su propio
  // WhatsApp). Solo METADATOS no sensibles: el token de acceso NUNCA se guarda
  // aquí (vive en la tabla protegida whatsapp_accounts, solo service role).
  connected?: boolean; // true cuando se conectó por el flujo oficial de Meta
  wabaId?: string; // id de la cuenta de WhatsApp Business del estudio
  phoneNumberId?: string; // id del número (lo usa la Cloud API para enviar)
  verifiedName?: string; // nombre verificado que ve el alumno en WhatsApp
}

export interface Subscription {
  status: SubscriptionStatus;
  plan: PlanId; // plan contratado (inicio / pro / premium)
  priceUsd: number; // precio mensual del plan contratado
  promoPriceUsd: number; // precio de la promo de lanzamiento (1)
  trialDays: number; // días de prueba de la promo (14)
  isPromo: boolean; // registrado dentro de la ventana de lanzamiento (3 meses)
  founder?: boolean; // parte del programa Fundador (primeros 10): Premium + bot a precio especial de por vida
  founderInvited?: boolean; // se registró por el link privado de fundador (ve la oferta Fundador)
  legacyPricing?: boolean; // precios HEREDADOS: conserva los precios previos al ajuste (clientes antiguos)
  promoPaymentId?: string; // id del pago de la promo de bienvenida (MP) — idempotencia
  promoSessionId?: string; // id de la sesión de la promo (Stripe) — idempotencia
  billingInterval?: 'monthly' | 'annual'; // periodo de cobro del plan (mensual por defecto)
  provider?: 'stripe' | 'mercadopago'; // proveedor con el que paga la suscripción
  mpPreapprovalId?: string; // id de la suscripción en Mercado Pago (si aplica)
  stripeSubscriptionId?: string; // id de la suscripción en Stripe (si aplica)
  stripeCustomerId?: string; // id del cliente en Stripe (si aplica)
  cancelAtPeriodEnd?: boolean; // se canceló el cobro recurrente (no se vuelve a cobrar)
  canceledAt?: string; // cuándo se canceló la suscripción
  trialEndsAt: string; // fin de la prueba
  currentPeriodEnd: string; // acceso hasta esta fecha
}

// Tipo de negocio: define cómo opera y qué ve en la app.
//  - 'studio': clases con cupo y créditos (lo original).
//  - 'gym':    membresía + acceso libre + check-in (sin clases obligatorias).
//  - 'mixed':  gimnasio boutique con clases Y acceso libre.
export type StudioType = 'studio' | 'gym' | 'mixed';

// Sucursal de un negocio multi-sucursal (plan Premium). La 1ª va incluida; cada
// sucursal adicional creada suma al cobro mensual (anti-fraude: se factura por
// las sucursales dadas de alta en el sistema).
export interface Branch {
  id: string;
  name: string;
  address?: string;
  phone?: string;
  active: boolean;
  createdAt: string;
}

export interface Studio {
  id: string;
  name: string;
  ceuCode: string;
  studioType: StudioType; // tipo de negocio (default 'studio')
  branches?: Branch[]; // sucursales (multi-sucursal, plan Premium). Vacío/1 = negocio de una sede
  phone: string;
  email: string;
  address: string;
  photos: string[]; // galería (URLs)
  branding: Branding;
  services: OptionalService[];
  whatsapp: WhatsappConfig;
  subscription: Subscription;
  stripeAccountId?: string; // cuenta Connect (Express) del estudio, para recibir pagos
  stripeChargesEnabled?: boolean; // el estudio ya puede recibir cobros en su cuenta
  mpConnected?: boolean; // el estudio conectó su cuenta de Mercado Pago (marketplace)
  moveyaPicks?: boolean; // aceptó el programa "Recomendados Move yA" (candado PERMANENTE: una vez true no se revierte)
}

export interface CoachProfile {
  bio: string;
  specialties: string[];
  yearsExp: number;
}

// Producto del punto de venta (POS/tienda).
//  - 'physical' (def.): producto físico con stock, se vende/aparta/paga.
//  - 'affiliate': enlace de afiliado (e-commerce, sin inventario); abre una URL
//    externa. No usa stock, carrito ni cobro dentro de la app.
export type ProductKind = 'physical' | 'affiliate';

export interface Product {
  id: string;
  studioId: string;
  name: string;
  description?: string;
  kind: ProductKind; // 'physical' (def.) o 'affiliate'
  url?: string; // solo 'affiliate': enlace externo al que se redirige
  priceUsd: number;
  stock: number;
  lowStock: number; // umbral de alerta de stock bajo
  photoUrl?: string;
  active: boolean;
  createdAt: string;
}

// Venta de producto (descuenta inventario y suma a ingresos de tienda).
export interface ProductSale {
  id: string;
  studioId: string;
  productId?: string;
  productName: string;
  userId?: string; // alumno (opcional); vacío = venta de mostrador
  qty: number;
  unitPrice: number;
  total: number;
  method: string;
  soldBy?: string;
  soldAt: string;
}

// Pedido de tienda (Fase A: "apartar"). El miembro arma un carrito y lo aparta;
// el admin lo cobra en mostrador y lo marca entregado (descuenta stock).
export interface StoreOrderItem {
  productId: string;
  name: string;
  qty: number;
  unitPrice: number;
}

export type StoreOrderStatus = 'pending' | 'fulfilled' | 'canceled';

export interface StoreOrder {
  id: string;
  studioId: string;
  userId: string;
  userName?: string;
  items: StoreOrderItem[];
  total: number;
  status: StoreOrderStatus;
  note?: string;
  createdAt: string;
  fulfilledAt?: string;
}

// Tipo de coach en gimnasios/mixtos:
//  - 'fijo':    instructor de planta del estudio (como siempre).
//  - 'externo': entrenador que renta el espacio y trae a sus propios alumnos.
//               El gym define libremente cómo le cobra (ver externalFeeNote).
export type CoachType = 'fijo' | 'externo';

// Config de pago de un coach (sirve para calcular su nómina por clases dadas).
//  - 'por_clase':    tarifa fija por cada clase impartida. 'rateFull' (opcional)
//                    es la tarifa cuando la clase queda LLENA (asistentes = cupo).
//  - 'por_asistente': tarifa por cada persona que asistió.
//  - 'fijo':         sueldo fijo por periodo ('period'); sus clases son control,
//                    no suman por clase (lo extra se ajusta a mano en la ocurrencia).
// El monto de cada clase siempre es EDITABLE por el admin; esto solo lo sugiere.
export interface CoachPay {
  mode: 'por_clase' | 'por_asistente' | 'fijo';
  rate: number; // por clase / por asistente / base por periodo (según 'mode')
  rateFull?: number; // solo 'por_clase': tarifa si la clase está llena (vacío = igual que rate)
  period?: 'mes' | 'quincena'; // solo 'fijo': cada cuánto se paga la base
}

export interface User {
  id: string;
  studioId: string;
  role: Role;
  fullName: string;
  email: string;
  phone: string;
  birthDate?: string; // fecha de nacimiento (ISO YYYY-MM-DD) — para el cumpleaños en el CRM
  avatarInitials: string;
  avatarUrl?: string; // foto de perfil (subida como archivo)
  createdAt: string;
  coachProfile?: CoachProfile;
  coachStatus?: CoachStatus; // solo coaches
  coachType?: CoachType; // solo coaches (gym/mixto): de planta o externo. Def. 'fijo'
  externalFeeNote?: string; // coach externo: cómo le cobra el gym (texto libre)
  coachPay?: CoachPay; // solo coaches: config de pago por clases dadas (nómina)
  externalCoachId?: string; // alumno: coach externo al que pertenece (sus clientes)
  branchId?: string; // sucursal a la que pertenece (multi-sucursal); vacío = sede principal
  source?: 'trial' | 'companion'; // de dónde llegó: clase de prueba / invitado 2x1
  // Estado del miembro: 'active' (def.), 'inactive' (dado de baja) o 'banned'
  // (vetado). Los no-activos se ocultan de las listas y no pueden usar la app.
  memberStatus?: 'active' | 'inactive' | 'banned';
  providerServiceId?: string; // (rol PROVIDER) id del servicio que atiende
  managedBy?: string; // (subcuenta/perfil vinculado) id del titular que lo gestiona
  platformOwner?: boolean; // dueño de la plataforma Move yA (acceso al panel de creador)
}

// Invitado a una clase (sin cuenta): clase de prueba o acompañante (2x1). Ocupa
// un lugar en la clase. Si luego se registra con el mismo teléfono, se reconoce.
export interface ClassGuest {
  id: string;
  studioId: string;
  sessionId: string;
  name: string;
  phone?: string;
  kind: 'trial' | 'companion'; // clase de prueba | acompañante 2x1
  cost: number; // lo que pagó por la clase de prueba (0 = gratis)
  hostUserId?: string | null; // 2x1: alumno que lo invitó
  createdAt: string;
}

// Tipo de plan que vende el negocio:
//  - 'credits': paquete por clases (descuenta 1 crédito por reserva). Lo original.
//  - 'access':  membresía de acceso libre (entrar cuando quieras durante la
//               vigencia; NO descuenta créditos). Para gimnasios/mixtos.
export type PackageKind = 'credits' | 'access';

// Periodo de cobro de una membresía de acceso. Define su vigencia y cómo se
// muestra ("Mensual", "Trimestral", etc.). "Por clase" = paquete de créditos.
export type BillingPeriod = 'day' | 'week' | 'biweekly' | 'month' | 'quarter' | 'year';

export interface Package {
  id: string;
  studioId: string;
  name: string;
  description: string;
  kind: PackageKind; // 'credits' (def.) o 'access'
  recurring?: boolean; // membresía de cobro mensual automático (domiciliación)
  period?: BillingPeriod; // periodo de cobro (solo membresías de acceso)
  priceUsd: number;
  classCredits: number; // solo relevante en 'credits'
  validityDays: number;
  active: boolean;
  eligibleClassIds: string[];
}

export interface UserPackage {
  id: string;
  userId: string;
  packageId: string;
  kind: PackageKind; // heredado del paquete al comprarlo
  creditsTotal: number;
  creditsUsed: number;
  purchasedAt: string;
  startsAt?: string; // inicio de vigencia (cola). Vacío = empieza al comprarse.
  expiresAt: string;
  active: boolean;
  stripeSubscriptionId?: string; // si es membresía domiciliada (cobro recurrente)
  cancelAtPeriodEnd?: boolean; // la domiciliación se cancela al terminar el periodo
  // Acceso dado "a crédito": el miembro ya tiene acceso pero el pago NO se ha
  // registrado. Genera un recordatorio para el alumno (banner) y para el estudio
  // (CRM) hasta que el admin registre el pago. Lo limpia `settleMembershipPayment`.
  paymentPending?: boolean;
  pendingDue?: string; // fecha acordada de pago (ISO), opcional
}

// Un lugar físico de la clase (cama de Reformer, bici, colchoneta…). El estudio
// lo acomoda en un mapa visual: x/y son porcentajes (0–100) sobre ese mapa, para
// reproducir la distribución real del salón. El alumno elige su lugar al reservar.
export interface Spot {
  id: string;
  label: string; // nombre visible (ej. "Reformer 1", "Bici 3")
  x: number; // posición horizontal en el mapa (0–100 %)
  y: number; // posición vertical en el mapa (0–100 %)
}

export interface ClassTemplate {
  id: string;
  studioId: string;
  name: string;
  durationMin: number;
  colorHex: string;
  photoUrl?: string; // foto que define el tipo de clase
  spots?: Spot[]; // lugares del salón (mapa editable); vacío/omitido = sin elegir lugar
}

export interface ClassSession {
  id: string;
  studioId: string;
  templateId: string;
  coachId: string | null;
  startsAt: string; // ISO — próxima ocurrencia (si es fija, se recorre +7 días cada semana)
  endsAt: string;
  capacity: number;
  recurring: boolean; // clase fija semanal: no se borra, solo se limpian sus reservas cada semana
}

export interface Booking {
  id: string;
  userId: string;
  sessionId: string;
  userPackageId: string | null;
  status: BookingStatus;
  createdAt: string;
  spot?: string; // lugar elegido (cama/bici), si el tipo de clase usa lugares
  penaltyUsd?: number; // adeudo por no asistir/cancelar tarde (0 = sin cargo)
  penaltyPaid?: boolean; // el estudio ya cobró/condonó ese adeudo
}

export interface Payment {
  id: string;
  userId: string;
  amountUsd: number;
  method: PaymentMethod;
  packageId?: string;
  concept: string;
  paidAt: string;
  registeredBy: 'studio' | 'online'; // manual (estudio) u online (pasarela)
}

// Egreso / gasto del negocio (salida de dinero) — para el reporte contable.
export interface Expense {
  id: string;
  studioId: string;
  concept: string;
  category?: string;
  amountUsd: number;
  spentAt: string;
  note?: string;
  createdAt: string;
}

// Producto del catálogo GLOBAL "Recomendados Move yA" (lo administra la plataforma).
export interface PlatformProduct {
  id: string;
  title: string;
  description?: string;
  imageUrl?: string;
  url: string;        // link de afiliado o de la tienda de la plataforma
  category?: string;
  priceText?: string; // texto libre, ej. "$499 MXN"
  active: boolean;
  sortOrder: number;
}

export interface StarEntry {
  id: string;
  userId: string;
  delta: number;
  reason: 'attendance' | 'redemption' | 'bonus';
  createdAt: string;
  rewardId?: string; // en un canje: qué recompensa se canjeó
}

export interface Reward {
  id: string;
  studioId: string;
  name: string;
  description: string;
  starCost: number;
  active: boolean;
}

export interface Goal {
  id: string;
  userId: string;
  title: string;
  targetValue: number; // meta: número de clases a asistir
  currentValue: number; // avance (clases asistidas en la ventana)
  periodEnd: string; // fecha límite
  achieved: boolean;
  createdAt?: string; // inicio de la ventana de conteo (cuándo se creó la meta)
}

// --- Bandeja de WhatsApp (chats + handoff a humano) ---
export type WaMode = 'bot' | 'human';

export interface WaConversation {
  id: string;
  studioId: string;
  contactPhone: string;
  contactName?: string;
  phoneNumberId?: string;
  mode: WaMode; // 'bot' = responde el asistente | 'human' = contesta una persona
  lastMessageAt?: string;
  lastMessageText?: string;
  lastDirection?: 'in' | 'out';
  unread: number;
  createdAt: string;
}

export interface WaMessage {
  id: string;
  conversationId: string;
  studioId: string;
  direction: 'in' | 'out';
  sender: 'contact' | 'bot' | 'human';
  body: string;
  createdAt: string;
}

export interface Database {
  studios: Studio[];
  users: User[];
  packages: Package[];
  userPackages: UserPackage[];
  classTemplates: ClassTemplate[];
  classSessions: ClassSession[];
  bookings: Booking[];
  payments: Payment[];
  stars: StarEntry[];
  rewards: Reward[];
  goals: Goal[];
  classGuests: ClassGuest[];
}
