import { Language } from './translations';

const CAR_DESCRIPTIONS_EN: Record<string, string> = {
  'vf-3':
    'VF 3 is VinFast’s most compact, bold, dynamic, and groundbreaking electric vehicle. Its boxy mini-SUV styling is optimized for agile urban mobility.',
  'vf-5':
    'VF 5 Plus ushers in the green mobility era for everyone. This agile A-segment SUV is packed with modern technology, optimal pricing, and expressive color choices.',
  'vf-6':
    'Crafted by renowned Italian studio Torino Design, VF 6 is the ideal compact family SUV with refined curves and a surprisingly spacious interior.',
  'vf-7':
    'VF 7 features an asymmetric cosmic design language penned by Pininfarina. Class-leading power delivers truly exhilarating driving dynamics.',
  'vf-8':
    'VinFast’s first global electric SUV. Blending the sleek elegance of a sedan with the muscular stance of a traditional SUV, backed by 5-star safety standards.',
  'vf-9':
    'VinFast’s flagship full-size luxury electric SUV. Spacecraft-inspired presence with a modern HUD, premium leather captain chairs, massage, and smart heating.',
};

const ENGINE_EN: Record<string, string> = {
  'Động cơ điện đơn (cầu sau)': 'Single Electric Motor (RWD)',
  'Động cơ điện đơn (cầu trước)': 'Single Electric Motor (FWD)',
  'Động cơ điện kép (AWD)': 'Dual Electric Motor (AWD)',
  'Động cơ điện': 'Electric Motor',
};

const ADAS_EN: Record<string, string> = {
  'Cảnh báo lệch làn': 'Lane Departure Warning',
  'Hỗ trợ phanh khẩn cấp': 'Emergency Brake Assist',
  'Camera lùi': 'Rearview Camera',
  'Giám sát hành trình': 'Cruise Control',
  'Cảnh báo điểm mù': 'Blind Spot Detection',
  'Cảnh báo giao thông phía sau': 'Rear Cross-Traffic Alert',
  'Hỗ trợ đỗ xe': 'Parking Assist',
  'Hỗ trợ lái trên đường cao tốc': 'Highway Driving Assist',
  'Hỗ trợ giữ làn tự động': 'Lane Keeping Assist',
  'Nhận diện biển báo giao thông': 'Traffic Sign Recognition',
  'Phanh tự động khẩn cấp': 'Automatic Emergency Braking',
  'Hỗ trợ kẹt xe lái bán tự động': 'Traffic Jam Semi-Autonomous Assist',
  'Tự động bám đuôi theo xe trước': 'Adaptive Cruise Following',
  'Cảnh báo tiền va chạm': 'Forward Collision Warning',
  'Đỗ xe thông minh điều khiển từ xa': 'Remote Smart Parking Assist',
  'Hỗ trợ di chuyển khi ùn tắc': 'Traffic Jam Assist',
  'Hỗ trợ lái trên cao tốc': 'Highway Assist',
  'Kiểm soát hành trình thích ứng': 'Adaptive Cruise Control',
  'Cảnh báo va chạm trước sau': 'Front & Rear Collision Warning',
  'Trợ lý ảo Alexa/VinFast': 'Alexa / VinFast Virtual Assistant',
  'Trợ lý lái xe nâng cao ADAS Level 2+': 'Advanced Driving Assist ADAS Level 2+',
  'Hệ thống gọi cứu hộ khẩn cấp SOS': 'Emergency SOS Call System',
  'Phanh tự động thích ứng': 'Adaptive Automatic Braking',
  'Tránh đâm va đỗ xe tự động': 'Collision Avoidance & Auto Parking',
};

const COLOR_EN: Record<string, string> = {
  'Trắng Sang Trọng': 'Luxury White',
  'Vàng Cát Sang Trọng': 'Luxury Sand Gold',
};

export function translateCarDescription(slug: string | undefined, fallback: string, lang: Language): string {
  if (lang === 'vi' || !slug) return fallback;
  return CAR_DESCRIPTIONS_EN[slug] || fallback;
}

export function translateEngine(engine: string | undefined, lang: Language): string {
  if (!engine) return lang === 'vi' ? 'Động cơ điện' : 'Electric Motor';
  if (lang === 'vi') return engine;
  return ENGINE_EN[engine] || engine;
}

export function translateChargingTime(val: string | undefined, lang: Language): string {
  if (!val) return lang === 'vi' ? '30 phút (10-70%)' : '30 mins (10-70%)';
  if (lang === 'vi') return val;
  return val.replace(/phút/gi, 'mins');
}

export function translateAdas(feature: string, lang: Language): string {
  if (lang === 'vi') return feature;
  return ADAS_EN[feature] || feature;
}

export function translateColorName(name: string | undefined, lang: Language): string {
  if (!name || lang === 'vi') return name || '';
  if (COLOR_EN[name]) return COLOR_EN[name];
  // Extract English name inside parentheses if present, e.g. "Vàng Năng Động (Zenith Yellow)" -> "Zenith Yellow"
  const match = name.match(/\(([^)]+)\)/);
  if (match && match[1]) return match[1];
  return name;
}
