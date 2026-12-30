// ============================================================
// CONFIGURACIÓN DE CLAVES Y CÓDIGOS VIGENTES - Educación Digital
// ============================================================

const STORAGE_KEY = 'educacion_digital_licencia';

// 1. Lista de 100 códigos individuales de Pago Único (365 días de acceso)
const CODIGOS_INDIVIDUALES = [
  'ED27-2NNJ', 'ED27-2QAN', 'ED27-38E7', 'ED27-487L', 'ED27-493B',
  'ED27-4YU6', 'ED27-5G2C', 'ED27-5K79', 'ED27-6ELB', 'ED27-6HP4',
  'ED27-822E', 'ED27-9TBF', 'ED27-A4GS', 'ED27-A9B4', 'ED27-B6DP',
  'ED27-B7WN', 'ED27-B83Q', 'ED27-BAU5', 'ED27-BJ4Y', 'ED27-BNTE',
  'ED27-CNMP', 'ED27-D4AG', 'ED27-DKFE', 'ED27-DLMA', 'ED27-DMWT',
  'ED27-E7H9', 'ED27-EHUC', 'ED27-ELN6', 'ED27-EVQ7', 'ED27-EW77',
  'ED27-FBCJ', 'ED27-G7TD', 'ED27-GCRF', 'ED27-GJRP', 'ED27-GP8S',
  'ED27-HADL', 'ED27-HQ8N', 'ED27-HREJ', 'ED27-HUQT', 'ED27-J2RN',
  'ED27-JAZF', 'ED27-JFT5', 'ED27-JSA7', 'ED27-JUGU', 'ED27-JY6T',
  'ED27-JYGF', 'ED27-JZZ8', 'ED27-KFYZ', 'ED27-L6DP', 'ED27-LAAF',
  'ED27-LFNV', 'ED27-LG27', 'ED27-LKWZ', 'ED27-LSA4', 'ED27-LXJ8',
  'ED27-M2HL', 'ED27-M9Q3', 'ED27-MAP4', 'ED27-MEZ2', 'ED27-MNZV',
  'ED27-MUEW', 'ED27-MZVY', 'ED27-N4QL', 'ED27-NJ42', 'ED27-NMC2',
  'ED27-NTJN', 'ED27-P3XG', 'ED27-P5L5', 'ED27-P6P7', 'ED27-PBAS',
  'ED27-PGZZ', 'ED27-QFY9', 'ED27-RCD9', 'ED27-RCUS', 'ED27-RGNU',
  'ED27-RLGW', 'ED27-RVSQ', 'ED27-RYNJ', 'ED27-S5GQ', 'ED27-SGZW',
  'ED27-TJHE', 'ED27-TMRJ', 'ED27-TWBE', 'ED27-U8CZ', 'ED27-UX7H',
  'ED27-V6L8', 'ED27-VK54', 'ED27-VMAN', 'ED27-W3W7', 'ED27-WEDJ',
  'ED27-WUXT', 'ED27-WV3H', 'ED27-XJHW', 'ED27-XJK3', 'ED27-XVF9',
  'ED27-XVQ3', 'ED27-Y24Y', 'ED27-Y8LU', 'ED27-YA48', 'ED27-YK7N',
  'PROFE-VIP'
];

// 2. Códigos institucionales para Cooperadoras / Escuelas
const CODIGOS_COOPERADORA = {
  'TECNICA463-2027': { dias: 365, escuela: 'E.E.T.P. N° 463' },
  'POLITECNICO-2027': { dias: 365, escuela: 'Instituto Politécnico' },
  'PRUEBA15': { dias: 15, escuela: 'Prueba Piloto Escolar' }
};

// ============================================================
// FUNCIONES DE ACTIVACIÓN Y VALIDACIÓN MANUAL
// ============================================================

function canjearCodigoManual(codigoIngresado) {
  if (!codigoIngresado) {
    return { exito: false, mensaje: 'Por favor, ingresá un código.' };
  }

  const codigoLimpio = codigoIngresado.trim().toUpperCase();

  if (CODIGOS_INDIVIDUALES.includes(codigoLimpio)) {
    activarLicencia(365, 'Pase Individual Anual');
    return { 
      exito: true, 
      mensaje: '✅ ¡Acceso Completo activado por 1 año (1º a 6º Año)!' 
    };
  }

  const planEscuela = CODIGOS_COOPERADORA[codigoLimpio];
  if (planEscuela) {
    activarLicencia(planEscuela.dias, `Convenio ${planEscuela.escuela}`);
    return { 
      exito: true, 
      mensaje: `✅ ¡Acceso activado para ${planEscuela.escuela}!` 
    };
  }

  return { 
    exito: false, 
    mensaje: '❌ Código inválido o vencido. Verificalo e intentá nuevamente.' 
  };
}

function canjearCodigoEscuela(codigoIngresado) {
  return canjearCodigoManual(codigoIngresado);
}

function activarLicencia(diasValidez, origen) {
  const ahora = new Date();
  const vencimiento = new Date(ahora.getTime() + diasValidez * 24 * 60 * 60 * 1000);
  
  const datosLicencia = {
    activa: true,
    origen: origen,
    expira: vencimiento.getTime()
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(datosLicencia));

  if (typeof actualizarBotonLicencia === 'function') {
    actualizarBotonLicencia();
  }

  const pantallaBloqueo = document.getElementById('pantalla-bloqueo-pro');
  if (pantallaBloqueo) {
    pantallaBloqueo.style.display = 'none';
  }
}

function tieneAccesoPremium() {
  const guardado = localStorage.getItem(STORAGE_KEY);
  if (!guardado) return false;

  try {
    const datos = JSON.parse(guardado);
    const ahora = new Date().getTime();
    
    if (datos.activa && ahora < datos.expira) {
      return true;
    } else {
      localStorage.removeItem(STORAGE_KEY);
      return false;
    }
  } catch (e) {
    return false;
  }
}
