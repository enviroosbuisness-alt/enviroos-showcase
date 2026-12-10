import type { ButtonHTMLAttributes, PropsWithChildren, ReactNode } from 'react';
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUp, AudioLines, Bot, Camera, CameraOff, Check,
  ChevronDown, CircleStop, CircleX, Cloud, CloudDownload, CloudFog, CloudLightning, CloudRain, CloudSnow, CloudSun, CloudUpload, Copy, Download, Droplet, Ear, ExternalLink,
  FlaskConical, Globe, History, House, Image, Leaf, Link2, List, Mic, MicOff, Minus, Moon,
  MapPin, MessageSquare, Pencil, PhoneOff, Play, Plus, QrCode, ReceiptText, RotateCcw, Route, Save, ScanLine, Send,
  Search, Settings, ShoppingCart, SlidersHorizontal, Sparkles, Sprout, Square, Store, Sun, Thermometer,
  Trash2, Truck, Undo2, Unlink2, Video, Volume2, Wind, X,
} from 'lucide-react';

const icons = {
  home: House, grass: Sprout, partly_cloudy_day: CloudSun, auto_awesome: Sparkles, history: History,
  smart_toy: Bot, eco: Leaf, water_drop: Droplet, storefront: Store, local_shipping: Truck, settings: Settings,
  language: Globe, expand_more: ChevronDown, light_mode: Sun, dark_mode: Moon, tune: SlidersHorizontal, thermometer: Thermometer,
  thermostat: Thermometer, air: Wind, science: FlaskConical, menu: List,
  arrow_forward: ArrowRight, arrow_back: ArrowLeft, arrow_upward: ArrowUp, arrow_downward: ArrowDown,
  add: Plus, remove: Minus, close: X, check: Check, cancel: CircleX, save: Save, edit: Pencil, copy: Copy,
  add_shopping_cart: ShoppingCart, shopping_cart: ShoppingCart, receipt_long: ReceiptText,
  send: Send, chat_bubble: MessageSquare, volume_up: Volume2, mic: Mic, mic_off: MicOff, hearing: Ear,
  graphic_eq: AudioLines, call_end: PhoneOff, play_arrow: Play, stop: Square, stop_circle: CircleStop,
  restart_alt: RotateCcw, cloud_download: CloudDownload, cloud_upload: CloudUpload, download: Download,
  image: Image, photo_camera: Camera, videocam: Video, videocam_off: CameraOff, open_in_new: ExternalLink,
  link: Link2, link_off: Unlink2, qr_code: QrCode, qr_code_scanner: ScanLine, delete_outline: Trash2,
  route: Route, undo: Undo2,
  pin: MapPin, cloud: Cloud, cloud_fog: CloudFog, cloud_lightning: CloudLightning, cloud_rain: CloudRain, cloud_snow: CloudSnow,
  search: Search,
};

export type IconName = keyof typeof icons;

export function Icon({ name }: { name: IconName }) {
  const Glyph = icons[name];
  return <Glyph className="icon" size={22} strokeWidth={1.8} aria-hidden="true" />;
}

export function Button({ icon, children, className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { icon?: IconName }) {
  return <button type="button" {...props} className={`button ${className}`}>{icon && <Icon name={icon} />}{children}</button>;
}

export function Panel({ children, className = '' }: PropsWithChildren<{ className?: string }>) {
  return <section className={`panel ${className}`}>{children}</section>;
}

export function PageHeading({ title, detail, action }: { title: string; detail?: string; action?: ReactNode }) {
  return <header className="page-heading"><div><h1>{title}</h1>{detail && <p>{detail}</p>}</div>{action}</header>;
}

export function Status({ children, tone }: PropsWithChildren<{ tone: 'good' | 'warn' | 'neutral' }>) {
  return <span className={`status ${tone}`}><span aria-hidden="true" />{children}</span>;
}
