import { useState, useEffect, useCallback, useMemo } from "react";
import { Menu, X, Clock, MapPin, Phone, Mail, Users, Calendar, ChevronRight, ChevronLeft, ChevronDown, Plus, Minus, Edit3, Trash2, Save, LogOut, Eye, EyeOff, Check, AlertCircle, Star, Flame, Leaf, UtensilsCrossed, Home, Info, BookOpen, CalendarCheck, MessageSquare, Settings, BarChart3, Grid3X3, Search, Filter, ArrowRight, RefreshCw, XCircle, CheckCircle, Image, Type, Tag, Layers, Sun, Camera, Instagram } from "lucide-react";

// ============================================================
// CONSTANTS & SEED DATA
// ============================================================
const STORAGE_KEYS = {
  content: "jasu:content",
  menu: "jasu:menu",
  specials: "jasu:specials",
  tables: "jasu:tables",
  reservations: "jasu:reservations",
  hours: "jasu:hours",
  credentials: "jasu:credentials",
  settings: "jasu:settings",
  clients: "jasu:clients",
};

const DAYS = ["Luni", "Marți", "Miercuri", "Joi", "Vineri", "Sâmbătă", "Duminică"];
const DAYS_SHORT = ["L", "Ma", "Mi", "J", "V", "S", "D"];
const DAY_MAP = { 0: 6, 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5 };

const DEFAULT_HOURS = [
  { day: "Luni", closed: false, slots: [{ open: "17:00", close: "22:30" }] },
  { day: "Marți", closed: false, slots: [{ open: "17:00", close: "22:30" }] },
  { day: "Miercuri", closed: false, slots: [{ open: "17:00", close: "22:30" }] },
  { day: "Joi", closed: false, slots: [{ open: "17:00", close: "22:30" }] },
  { day: "Vineri", closed: false, slots: [{ open: "12:00", close: "22:30" }] },
  { day: "Sâmbătă", closed: false, slots: [{ open: "12:00", close: "22:30" }] },
  { day: "Duminică", closed: false, slots: [{ open: "12:00", close: "22:30" }] },
];

const DEFAULT_TABLES = {
  interior: [
    { id: "I1", name: "Masa I1", seats: 2, shape: "round", active: true, combinable: false },
    { id: "I2", name: "Masa I2", seats: 2, shape: "round", active: true, combinable: false },
    { id: "I3", name: "Masa I3", seats: 4, shape: "square", active: true, combinable: true },
    { id: "I4", name: "Masa I4", seats: 4, shape: "square", active: true, combinable: true },
    { id: "I5", name: "Masa I5", seats: 4, shape: "square", active: true, combinable: true },
    { id: "I6", name: "Masa I6", seats: 2, shape: "round", active: true, combinable: false },
    { id: "I7", name: "Masa I7", seats: 4, shape: "square", active: true, combinable: true },
    { id: "I8", name: "Masa I8", seats: 4, shape: "rect", active: true, combinable: false },
  ],
  terrace: [
    { id: "T1", name: "Masa T1", seats: 2, shape: "round", active: true, combinable: false },
    { id: "T2", name: "Masa T2", seats: 2, shape: "round", active: true, combinable: false },
    { id: "T3", name: "Masa T3", seats: 4, shape: "square", active: true, combinable: true },
    { id: "T4", name: "Masa T4", seats: 4, shape: "square", active: true, combinable: true },
    { id: "T5", name: "Masa T5", seats: 2, shape: "round", active: true, combinable: false },
    { id: "T6", name: "Masa T6", seats: 4, shape: "square", active: true, combinable: true },
    { id: "T7", name: "Masa T7", seats: 4, shape: "square", active: true, combinable: true },
    { id: "T8", name: "Masa T8", seats: 4, shape: "rect", active: true, combinable: false },
    { id: "T9", name: "Masa T9", seats: 2, shape: "round", active: true, combinable: false },
    { id: "T10", name: "Masa T10", seats: 2, shape: "round", active: true, combinable: false },
  ],
  terraceSuspension: { mode: "active" }, // modes: "active", "permanent" (from date), "interval" (start-end)
};

const DEFAULT_MENU = {
  categories: [
    { id: "mains", name: "Mains", order: 0 },
    { id: "sides", name: "Sides & Salads", order: 1 },
    { id: "desserts", name: "Desserts", order: 2 },
  ],
  items: [
    { id: "m1", categoryId: "mains", name: "Onion Tartine, But Welsh", description: "shokupan, ceapă caramelizată, cremă brânză cu Guiness", price: 30, weight: "220g", addons: "", badges: [], active: true, image: "", order: 0 },
    { id: "m2", categoryId: "mains", name: "Asian Steak Tartare", description: "mușchi vită/vrăbioară, chipsuri cartofi, condimente", price: 54, weight: "200g", addons: "", badges: [], active: true, image: "", order: 1 },
    { id: "m3", categoryId: "mains", name: "Gruyere Bombs", description: "gruyere, mornay, parmigiano, panko", price: 38, weight: "240g", addons: "", badges: [], active: true, image: "", order: 2 },
    { id: "m4", categoryId: "mains", name: "Shrimptoast", description: "shokupan, creveți, condimente, spicy mayo", price: 48, weight: "220g", addons: "", badges: [], active: true, image: "", order: 3 },
    { id: "m5", categoryId: "mains", name: "Fried Chicken Sandwich", description: "brioșă, pulpă pui crocantă, miso mayo, miere picantă, murături", price: 50, weight: "300g", addons: "(add fries 10 lei)", badges: [], active: true, image: "", order: 4 },
    { id: "m6", categoryId: "mains", name: "Cheeseburger", description: "brioșă susan, carne vită, felie brânză homemade, ceapă albă, sos, castravete murat", price: 68, weight: "360g", addons: "(add fries 10 lei/add bacon 10 lei)", badges: [], active: true, image: "", order: 5 },
    { id: "m7", categoryId: "mains", name: "Steve Martin's \"Damburger\"", description: "brioșă susan, carne vită și rață, gruyere mornay, ceapă caramelizată, bearnaise mayo, sos bordelaise", price: 78, weight: "340g", addons: "(add fries 10 lei)", badges: [], active: true, image: "", order: 6 },
    { id: "m8", categoryId: "mains", name: "French Dip", description: "demibaghetă, roast de vită, gruyere mornay, ceapă caramelizată, creme fraiche cu hrean, jus de vită", price: 82, weight: "400g", addons: "(add fries 10 lei)", badges: [], active: true, image: "", order: 7 },
    { id: "m9", categoryId: "mains", name: "Steak Bordelaise", description: "bavetă/vrăbioară, sos bordelaise", price: 95, weight: "280g", addons: "", badges: [], active: true, image: "", order: 8 },
    { id: "s1", categoryId: "sides", name: "Fries", description: "", price: 25, weight: "250g", addons: "", badges: [], active: true, image: "", order: 0 },
    { id: "s2", categoryId: "sides", name: "Truffle Fries Parmigiano", description: "", price: 30, weight: "250g", addons: "", badges: [], active: true, image: "", order: 1 },
    { id: "s3", categoryId: "sides", name: "Padron Peppers", description: "", price: 30, weight: "150g", addons: "", badges: [], active: true, image: "", order: 2 },
    { id: "s4", categoryId: "sides", name: "Caesar Salad", description: "", price: 40, weight: "200g", addons: "", badges: [], active: true, image: "", order: 3 },
    { id: "ds1", categoryId: "desserts", name: "Chocolate Cake", description: "", price: 35, weight: "150g", addons: "", badges: [], active: true, image: "", order: 0 },
    { id: "ds2", categoryId: "desserts", name: "Crispy \"Pain Perdu\" Tiramisu", description: "", price: 35, weight: "200g", addons: "", badges: [], active: true, image: "", order: 1 },
  ],
};

const DEFAULT_SPECIALS = [
  { id: "sp1", name: "BBQ Smash Burger", description: "Pulled pork, sos BBQ smoky, coleslaw, jalapeños", price: 72, weight: "380g", categoryId: "mains", badges: [], image: "", days: [4], dateRange: null, active: true, addons: "(add fries 10 lei)" },
  { id: "sp2", name: "Sunday Brunch Burger", description: "Bacon, ou prăjit, avocado, hollandaise", price: 66, weight: "350g", categoryId: "mains", badges: [], image: "", days: [6], dateRange: null, active: true, addons: "(add fries 10 lei)" },
  { id: "sp3", name: "Loaded Truffle Fries", description: "Truffle fries, cheddar fondue, bacon crispy, ceapă verde", price: 42, weight: "300g", categoryId: "sides", badges: [], image: "", days: [4, 5], dateRange: null, active: true, addons: "" },
];

// SVG Logo — actual brand asset
function JasuLogo({ height = 40, className = "", color, style = {} }) {
  const fill = color || "#4b573e";
  const w = height * (2478.87 / 631.94);
  return (
    <svg width={w} height={height} viewBox="0 0 2478.87 631.94" className={className} style={style} xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Jasu">
      <g transform="translate(-260.56 -1063.28)">
        <path fill={fill} d="M1449.62,1516.19c0,45.81.12,83.13-.07,120.46,0,9.64-.8,19.29-1.69,28.9-1,10.3-5.77,15.38-16.23,17.27a92.93,92.93,0,0,1-15.88,1.43c-30.66.15-61.32.13-92,.13-22,0-44,.08-66-.16a101.8,101.8,0,0,1-17.83-1.89c-8.46-1.63-12.76-6.6-13.32-15.12a96.77,96.77,0,0,1,.21-16c1.27-12.59,2.92-25.13,4.42-37.7q2.57-21.32,5.15-42.63c1.65-13.55,3.29-27.11,5-40.65q3.58-28.23,7.3-56.46c.48-3.63,1.18-7.24,1.51-10.89a29.93,29.93,0,0,0-.18-7,5.79,5.79,0,0,0-4.42-4.9c-2.53-.72-5.84.15-7,2.54a26.31,26.31,0,0,0-2.53,8.44c-1.52,13.22-2.49,26.51-4.18,39.71-3.5,27.29-10.77,53.59-22.72,78.4-16.26,33.72-39.34,61.73-71.23,81.85-22.8,14.39-47.7,23.46-74.21,28.45-25.76,4.84-51.73,5.43-77.67,3.77-35.57-2.28-69.79-10.41-101.48-27.48a137.53,137.53,0,0,1-28.62-20,116.75,116.75,0,0,1-28.89-41.54c-7.13-17.4-11.4-35.49-10.88-54.5.3-11-.18-22,2.2-32.84,5.76-26.36,17.54-49.41,36.43-68.83,13.39-13.76,28.75-24.62,45.72-33.53,28.62-15,59.28-23.76,90.72-30.23,22.87-4.71,46-7,69.3-8.79,27.65-2.13,55.28-1.58,82.9-1.21,18.29.24,36.55,2.12,54.82,3.21a82.17,82.17,0,0,0,11,.19c5.61-.41,8.38-4.25,7-9.66a23,23,0,0,0-2.94-6.25c-4.92-7.86-12.18-13.11-20-17.68a113.11,113.11,0,0,0-32.62-12.26,247.46,247.46,0,0,0-53.48-6.26c-12,0-24-.56-36,.32a411.28,411.28,0,0,0-62.17,9.38,454.54,454.54,0,0,0-101.3,36.55,123.31,123.31,0,0,1-12.74,5.76c-8.68,3.17-15.94-.8-18-10a147.36,147.36,0,0,1-2.2-16.82,76,76,0,0,1-.14-8c0-40-.11-80,.06-120,0-7.3,1.07-14.59,1.7-21.88.59-6.84,4.3-11.87,9.82-15.48a68,68,0,0,1,10.68-5.37c16.19-6.92,33.27-11.1,50.18-15.73a647.24,647.24,0,0,1,90.66-17.86c21.74-2.71,43.55-4.91,65.53-4.73,6,0,12-.63,17.94-.93,2.32-.11,4.66-.18,7-.08,8.31.35,16.62.92,24.94,1.16a413.68,413.68,0,0,1,118.72,20.45c35.47,11.74,68.06,29,96.46,53.42,30.87,26.58,54.27,58.44,67.28,97.5,7.64,22.94,11.41,46.38,12.69,70.53C1450.84,1431.41,1448.66,1478.05,1449.62,1516.19Zm-296.17-70.31c-12.7.89-26,1.34-39.21,2.91a219.33,219.33,0,0,0-30.32,6,77.33,77.33,0,0,0-38,22.76,50.23,50.23,0,0,0-12.37,23.56c-2.75,12.67.61,23.75,9.18,33.23,7.17,7.92,16.61,12,26.63,15,21.25,6.2,42.21,4.15,62.85-2.71a80.13,80.13,0,0,0,17.16-7.89c27-16.85,42.56-41.46,48.44-72.45a44.05,44.05,0,0,0,.62-9.94c-.19-4.48-2.29-6.71-6.51-7.6a28.93,28.93,0,0,0-4-.47C1176.65,1447.45,1165.37,1446.69,1153.45,1445.88Z"/>
        <path fill={fill} d="M2738.31,1385.19q0,97.47.05,194.94c0,15.31,1.11,30.62,1.08,45.93,0,12.06-.89,24.12-1.55,36.17a31.36,31.36,0,0,1-1,6.54c-2.06,7.44-6.3,12.8-14.06,13.9a127.58,127.58,0,0,1-13.87,1.53c-8.66.27-17.33.18-26,.18q-69.48,0-139,0c-7,0-14-.08-20.87-1.69-8.69-2-13.26-6.85-14.16-15.7a43.47,43.47,0,0,1,.05-9c1.32-12.25,2.8-24.48,4.23-36.72q2.72-23.31,5.44-46.62,3.56-30.26,7.14-60.5c1.55-13.23,3-26.46,4.65-39.68,2.44-20.17,5-40.32,7.41-60.48.85-6.94,1.66-13.88,2.38-20.84a29.88,29.88,0,0,0,0-6c-.35-3.53-2.54-5.92-5.41-6.24a6.88,6.88,0,0,0-7,4.57,32,32,0,0,0-1.75,6.74c-2.11,13.83-4.22,27.66-6.17,41.51a710,710,0,0,1-20.2,95.75c-9.18,32.21-22.12,62.82-40.65,90.89a179.06,179.06,0,0,1-22.44,28.05c-11.81,11.84-25.14,21.72-40.54,28.73-18.7,8.52-38.28,13.16-58.6,15.78-18.63,2.41-37.27,2.4-55.87,1.3a179.25,179.25,0,0,1-70.15-18.31,147,147,0,0,1-64.92-63.06c-12.15-22.52-19.3-46.72-23.78-71.8a419.47,419.47,0,0,1-6.44-74.54q.07-140.46,0-280.92c0-3.67,0-7.34.26-11,.83-14.21,7.09-20.58,21-21.45,3.33-.2,6.67-.26,10-.26q84.46,0,169,0a110.11,110.11,0,0,1,13,.62c8.8,1,15.55,6.43,17.09,15.64a81.51,81.51,0,0,1,1.2,10.89c.22,7.33.18,14.66.19,22,.06,55.32-.1,110.64.26,166a243.69,243.69,0,0,0,7.24,58.37,89.92,89.92,0,0,0,17,33.64c9.35,11.85,22.14,18,36.72,20.37a94.54,94.54,0,0,0,29.89,0c19.79-3.12,34-14.47,44-31.37a110.4,110.4,0,0,0,11.88-28.51,360.76,360.76,0,0,0,9.91-61c1.44-17.3,1.06-34.62,2-51.89,2.2-39.3.54-78.61,1.17-117.91.1-5.66,0-11.35.44-17,1-12.29,7.44-18.56,19.84-19.49,4.32-.32,8.66-.35,13-.35q82,0,163.95,0c4.67,0,9.35,0,14,.45,9.92.94,15,5.37,17.47,15a44.17,44.17,0,0,1,1.14,8.89c.23,5.66.26,11.33.27,17q0,95.48,0,191Z"/>
        <path fill={fill} d="M1522.56,1547.76c0-25-.11-50,.08-75a65.42,65.42,0,0,1,1.9-15.79c2.37-9.14,10.13-12.42,18.69-8.27a88.83,88.83,0,0,1,9.33,5.81c10.9,7.07,21.54,14.57,32.71,21.18,35.35,20.93,73.39,34.47,113.82,41.88,29.38,5.38,58.9,6.37,88.59,5.61a98.83,98.83,0,0,0,32.18-6.52,26.75,26.75,0,0,0,11.43-7.8c4.67-5.58,4.12-12.29-1.84-16.54a42.86,42.86,0,0,0-10.7-5.23c-12.32-4.31-25.11-6.73-38-8.27-23.84-2.83-47.48-6.85-71-11.33-17.66-3.36-35.39-6.61-52.82-11a276.65,276.65,0,0,1-79-33.17c-22.3-13.77-40.48-31.46-51.85-55.4a137.29,137.29,0,0,1-11.93-41.06c-3.37-25.22.77-49.07,10.69-72.19a118.3,118.3,0,0,1,19.21-30.29,175.15,175.15,0,0,1,54.61-43,346.69,346.69,0,0,1,92.54-31,457.13,457.13,0,0,1,79.43-7.89c16.65-.2,33.29.08,49.9.69,20,.74,39.8,3.41,59.54,6.6a560.38,560.38,0,0,1,99.51,25.86,265.6,265.6,0,0,1,31.21,13.37c7.79,4,12.43,9.84,13.21,18.6.61,7,1.62,13.92,1.66,20.88q.25,53.49,0,107c0,7.6-1.15,15.19-1.8,22.79a14.53,14.53,0,0,1-.28,1.87c-1.74,7.48-6.49,11-13.77,10.43-3.77-.31-7-2-10.2-3.81-13.45-7.33-26.73-15-40.49-21.74-28.57-13.93-58.64-23.7-89.59-30.87a430.38,430.38,0,0,0-55.18-9.1c-17.88-1.73-35.85-3.43-53.85-2.22a202.74,202.74,0,0,0-27.68,3.72c-6.11,1.28-12,4-17.72,6.56a17.6,17.6,0,0,0-6.22,4.86c-5.9,7.1-5.25,14.29,1.89,20.09a36.85,36.85,0,0,0,8.64,4.87c12,5.21,24.8,7.82,37.64,9.76,20.74,3.15,41.56,5.82,62.37,8.47,35.4,4.51,70.56,10.31,104.87,20.34,24,7,47.6,15.27,69.72,27.19,16.62,9,31,20.46,42.79,35.41a107.5,107.5,0,0,1,21.46,45.68,81.77,81.77,0,0,1,1.75,12.83c.31,7.32.38,14.67.16,22-1,31.71-11.58,59.81-31.34,84.66-13.93,17.52-31.38,30.65-50.24,42.18-25.07,15.33-52.66,24-81,30.61a452,452,0,0,1-63.13,9.93c-15.58,1.37-31.23,2.09-46.87,2.58-13.32.42-26.66.07-40,.13-20,.09-39.89-1.88-59.79-3.7a567.8,567.8,0,0,1-76.85-12.68c-21.09-4.89-42.08-10.34-62.15-18.66a141.9,141.9,0,0,1-14.36-7,19.13,19.13,0,0,1-10.11-14.15,109.88,109.88,0,0,1-1.7-15.84C1522.46,1597.75,1522.56,1572.75,1522.56,1547.76Z"/>
        <path fill={fill} d="M528.71,1221a7.66,7.66,0,0,0-10-6.19l-1.47.52c-13.22,4.81-26.91,7.64-40.75,9.83a258.18,258.18,0,0,1-35.76,3.59c-7.65.13-15.29,1.2-22.93,1.09a143.92,143.92,0,0,1-21.83-2c-5.55-.94-9.48-4.78-11.42-10.17a34.31,34.31,0,0,1-1.77-7.75,92.51,92.51,0,0,1-.43-10q0-53.49,0-107a85.39,85.39,0,0,1,.54-11c1.41-11,8.05-17.35,19-18.44,3-.29,6-.21,9-.21h327a75.44,75.44,0,0,1,10,.39c9.49,1.3,15.7,7.31,17.4,16.71a41.89,41.89,0,0,1,.59,6c.23,6,.27,12,.27,17.94q0,156,0,312c0,7.67.06,15.34-.19,23-1.2,37-7.93,72.83-22.23,107-10.9,26.06-25.8,49.46-45.73,69.79-30,30.59-66.08,50.19-106.74,62.19-25.34,7.48-51.22,11.8-77.48,14.53a468.53,468.53,0,0,1-81.87,1.06c-46.78-3.34-92.33-13.08-135.6-31.81a223.37,223.37,0,0,1-22.1-11.58,23.17,23.17,0,0,1-11.58-16.71c-.7-3.91-1.3-7.85-1.76-11.79a51.45,51.45,0,0,1-.32-6q0-81,0-162.06c0-7,.09-14,1.94-20.85a32,32,0,0,1,1.42-4.77c3.06-6.84,9.38-8.7,15.54-4.38,2.7,1.89,5,4.39,7.51,6.56,9.09,7.81,17.86,16.05,27.39,23.28,24.43,18.55,52.24,29,82.54,33.23a183.52,183.52,0,0,0,34.88,1.66c14.67-.75,29.22-2.63,43.11-7.77,14.35-5.31,26.69-13.46,36.11-25.77a72,72,0,0,0,9.79-18.47c6.13-16,8.78-32.81,9.57-49.85.47-10.32.32-20.66.31-31,0-38,0-76-.27-114a198,198,0,0,0-1.69-20.89Z"/>
      </g>
    </svg>
  );
}


const DEFAULT_CONTENT = {
  hero: {
    title: "JASU",
    subtitle: "Burgeri Făcuți cu Suflet",
    tagline: "Ingrediente proaspete. Rețete bold. Vibe honest.",
    cta1: "Vezi Meniul",
    cta2: "Rezervă o Masă",
  },
  about: {
    title: "Povestea Noastră",
    story: "JASU s-a născut din dorința simplă de a face cel mai bun burger din oraș. Am pornit de la zero, cu o pasiune enormă pentru ingrediente de calitate și rețete care surprind. Fiecare burger e gândit, testat și perfecționat până când zici 'wow'. Nu suntem un lanț, suntem un loc unde fiecare masă contează.",
    ownerName: "Alex",
    ownerRole: "Fondator & Chef",
    ownerImage: "",
    values: [
      { icon: "leaf", title: "Ingrediente Fresh", text: "Totul e proaspăt, de la furnizori locali" },
      { icon: "flame", title: "Pasiune Reală", text: "Fiecare rețetă e testată de zeci de ori" },
      { icon: "users", title: "Comunitate", text: "Un loc unde te simți ca acasă" },
    ],
  },
  contact: {
    address: "Str. Exemplu Nr. 42, București",
    phone: "+40 721 234 567",
    email: "hello@jasu.ro",
    mapsEmbed: "https://maps.google.com/?q=44.4268,26.1025",
    mapsQuery: "44.4268,26.1025",
    socials: {
      instagram: "https://www.instagram.com/jasubucharest/",
      tiktok: "https://www.tiktok.com/@jasubucharest",
      facebook: "https://www.facebook.com/jasubucharest",
    },
  },
  gallery: [
    { id: "g1", url: "", caption: "Interior JASU" },
    { id: "g2", url: "", caption: "Classic JASU Burger" },
    { id: "g3", url: "", caption: "Terasă" },
    { id: "g4", url: "", caption: "Echipa JASU" },
  ],
};

const DEFAULT_CREDENTIALS = {
  admin: { user: "admin", pass: "jasu2026" },
  reservations: { user: "staff", pass: "jasu2026" },
};

const DEFAULT_SETTINGS = {
  reservationDuration: 90,
  slotInterval: 30,
  maxPartySize: 12,
};

function generateSeedReservations() {
  const names = ["Andrei Popescu", "Maria Ionescu", "Elena Dumitrescu", "Alexandru Popa", "Ana Radu", "Mihai Stan", "Cristina Moldovan", "George Toma", "Ioana Marin", "Dan Florea", "Raluca Petre", "Vlad Nistor", "Simona Barbu", "Cosmin Dinu", "Laura Gheorghe", "Adrian Lungu", "Diana Neagu", "Bogdan Ilie", "Alina Manole", "Radu Stoica"];
  const phones = ["+40 721 111 222", "+40 732 333 444", "+40 743 555 666", "+40 754 777 888", "+40 765 999 000", "+40 721 234 567", "+40 732 345 678", "+40 743 456 789"];
  const emails = ["andrei@email.com", "maria@gmail.com", "elena.d@yahoo.com", "alex.p@email.com", "ana.radu@gmail.com", "mihai@email.com", "cristina.m@yahoo.com", "george@email.com"];
  const sources = ["website", "phone", "email", "walkin"];
  const statuses = ["confirmed", "confirmed", "confirmed", "pending", "arrived"];
  const zones = ["interior", "terrace"];
  const interiorTables = DEFAULT_TABLES.interior;
  const terraceTables = DEFAULT_TABLES.terrace;
  const today = new Date();
  const res = [];

  for (let dayOffset = -3; dayOffset <= 14; dayOffset++) {
    const d = new Date(today);
    d.setDate(d.getDate() + dayOffset);
    const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const jsDay = d.getDay();
    const dayIdx = DAY_MAP[jsDay];

    // Skip if closed (Mon-Thu open 17:00, Fri-Sun open 12:00)
    const isWeekend = dayIdx >= 4; // Fri, Sat, Sun
    const openHour = isWeekend ? 12 : 17;
    const closeHour = 22;

    // Generate 3-8 reservations per day
    const count = 3 + Math.floor(Math.random() * 6);
    for (let j = 0; j < count; j++) {
      const hour = openHour + Math.floor(Math.random() * (closeHour - openHour));
      const minute = Math.random() > 0.5 ? "00" : "30";
      const time = `${String(hour).padStart(2, "0")}:${minute}`;
      const partySize = [2, 2, 2, 4, 4, 3, 6, 5][Math.floor(Math.random() * 8)];
      const zone = zones[Math.floor(Math.random() * 2)];
      const tablelist = zone === "interior" ? interiorTables : terraceTables;
      const table = tablelist[Math.floor(Math.random() * tablelist.length)];
      const name = names[Math.floor(Math.random() * names.length)];
      const status = dayOffset < -1 ? (Math.random() > 0.15 ? "completed" : "cancelled") 
        : dayOffset === -1 ? (j < 2 ? "completed" : j < 4 ? (Math.random() > 0.5 ? "completed" : "noshow") : "completed")
        : dayOffset === 0 ? (Math.random() > 0.5 ? "confirmed" : Math.random() > 0.3 ? "arrived" : "pending") 
        : (Math.random() > 0.3 ? "confirmed" : "pending");

      res.push({
        id: `seed-${dateStr}-${j}`,
        date: dateStr,
        time,
        partySize,
        zone,
        tableId: table.id,
        tableIds: [table.id],
        tableName: table.name,
        name,
        email: emails[Math.floor(Math.random() * emails.length)],
        phone: phones[Math.floor(Math.random() * phones.length)],
        notes: Math.random() > 0.7 ? ["Aniversare", "Loc lângă fereastră", "Alergic la gluten", "Cu copii mici", "Business dinner"][Math.floor(Math.random() * 5)] : "",
        status,
        source: sources[Math.floor(Math.random() * sources.length)],
        duration: 90,
        createdAt: new Date(d.getTime() - Math.random() * 86400000 * 3).toISOString(),
      });
    }
  }
  return res;
}

// ============================================================
// STORAGE HELPERS — localStorage based
// ============================================================
async function loadData(key, fallback) {
  try {
    const r = localStorage.getItem(`jasu_${key}`);
    return r ? JSON.parse(r) : fallback;
  } catch {
    return fallback;
  }
}

async function saveData(key, data) {
  try {
    localStorage.setItem(`jasu_${key}`, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

// ============================================================
// UTILITY HOOKS & HELPERS
// ============================================================
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 6);
}

function getTodayDayIndex() {
  const d = new Date().getDay();
  return DAY_MAP[d];
}

function formatDate(d) {
  if (!d) return "";
  const dt = new Date(d);
  return dt.toLocaleDateString("ro-RO", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

function formatDateShort(d) {
  if (!d) return "";
  const dt = new Date(d);
  return dt.toLocaleDateString("ro-RO", { day: "2-digit", month: "2-digit", year: "numeric" });
}

function toDateStr(d) {
  const dt = new Date(d);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
}

function getDayIndex(dateStr) {
  const d = new Date(dateStr).getDay();
  return DAY_MAP[d];
}

function timeToMin(t) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function minToTime(m) {
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

// Calculate real reservation end time: 90 min + round up to next :00 or :30
function getReservationEndMin(startMin, baseDuration = 90) {
  const rawEnd = startMin + baseDuration;
  const mins = rawEnd % 60;
  if (mins === 0 || mins === 30) return rawEnd; // already on boundary
  if (mins < 30) return rawEnd + (30 - mins); // round up to :30
  return rawEnd + (60 - mins); // round up to :00
}

// Check if a reservation is active at a given minute
function isResActiveAtMin(r, atMin, settings) {
  // completed (Au Plecat) and cancelled don't block tables
  if (r.status === "completed" || r.status === "cancelled" || r.status === "noshow") return false;
  const rStart = timeToMin(r.time);
  const rEnd = getReservationEndMin(rStart, settings?.reservationDuration || 90);
  return atMin >= rStart && atMin < rEnd;
}

// Calculate total daily capacity: totalSeats × number of possible 90-min rotations in the day
function getDailyCapacity(hours, date, totalSeats, settings, tables) {
  const dayHours = normalizeDay(resolveHoursForDate(hours, date));
  if (!dayHours || dayHours.closed || !dayHours.slots?.length) return 0;
  let totalMinutes = 0;
  for (const period of dayHours.slots) {
    totalMinutes += timeToMin(period.close) - timeToMin(period.open);
  }
  const slotsPerDay = Math.floor(totalMinutes / (settings?.reservationDuration || 90));
  // If tables provided, calculate actual seats for this date (terrace may be inactive)
  let seats = totalSeats;
  if (tables) {
    const interior = (tables.interior || []).filter(Boolean);
    const terrace = isTerraceActive(tables, date) ? (tables.terrace || []).filter(Boolean) : [];
    seats = [...interior, ...terrace].reduce((s, t) => s + (t.seats || 4), 0);
  }
  return seats * Math.max(slotsPerDay, 1);
}

function getDailyOccupancy(reservations, date, hours, totalSeats, settings, tables) {
  const capacity = getDailyCapacity(hours, date, totalSeats, settings, tables);
  if (capacity === 0) return 0;
  const dayRes = reservations.filter((r) => r.date === date && !["cancelled","noshow"].includes(r.status));
  const totalPeople = dayRes.reduce((sum, r) => sum + r.partySize, 0);
  return Math.min((totalPeople / capacity) * 100, 100);
}

function resolveHoursForDate(hours, dateStr) {
  // Handle old format (plain array of 7 days)
  if (Array.isArray(hours)) return hours[getDayIndex(dateStr)];
  // New format with base + overrides
  const overrides = hours.overrides || [];
  for (let i = overrides.length - 1; i >= 0; i--) {
    const ov = overrides[i];
    const ovEnd = ov.endDate || ov.startDate; // empty endDate = single day
    if (dateStr >= ov.startDate && dateStr <= ovEnd) {
      return ov.schedule[getDayIndex(dateStr)];
    }
  }
  const base = hours.base || hours;
  return Array.isArray(base) ? base[getDayIndex(dateStr)] : null;
}

function resolveBaseHours(hours) {
  if (Array.isArray(hours)) return hours;
  return hours.base || DEFAULT_HOURS;
}

// Normalize a day entry: old {open,close,closed} -> new {closed, slots:[{open,close}]}
function normalizeDay(d) {
  if (!d) return { closed: true, slots: [] };
  if (d.slots) return d;
  if (d.closed) return { closed: true, slots: [], day: d.day };
  return { closed: false, slots: [{ open: d.open || "12:00", close: d.close || "22:00" }], day: d.day };
}

function formatDayHours(d) {
  const nd = normalizeDay(d);
  if (nd.closed || !nd.slots?.length) return "Închis";
  return nd.slots.map((s) => `${s.open}–${s.close}`).join(" · ");
}

function getAvailableSlots(date, hours, settings, reservations, tables) {
  const dayHours = normalizeDay(resolveHoursForDate(hours, date));
  if (!dayHours || dayHours.closed || !dayHours.slots?.length) return [];

  const slots = [];
  for (const period of dayHours.slots) {
    const openMin = timeToMin(period.open);
    const closeMin = timeToMin(period.close);
    // Don't offer slots within 60 min of closing (not enough time for a full reservation)
    const lastAllowed = closeMin - 60;
    const lastSlot = closeMin - settings.slotInterval;
    for (let m = openMin; m <= lastSlot; m += settings.slotInterval) {
      if (m > lastAllowed) continue;
      slots.push(minToTime(m));
    }
  }
  return slots;
}

function getAvailableTablesForSlot(date, time, partySize, zone, tables, reservations, settings) {
  const slotStart = timeToMin(time);
  const slotEnd = getReservationEndMin(slotStart, settings.reservationDuration);

  const dayReservations = reservations.filter(
    (r) => r.date === date && !["cancelled","completed","noshow"].includes(r.status)
  );

  const zones = zone === "any" ? ["interior", "terrace"] : [zone];
  const available = [];

  function isTableFree(table, zone) {
    return !dayReservations.some((r) => {
      const ids = r.tableIds || [r.tableId];
      if (!ids.includes(table.id)) return false;
      const rStart = timeToMin(r.time);
      const rEnd = getReservationEndMin(rStart, r.duration || settings.reservationDuration);
      return slotStart < rEnd && slotEnd > rStart;
    });
  }

  for (const z of zones) {
    if (z === "terrace" && !isTerraceActive(tables, date)) continue;
    const zoneTables = (z === "interior" ? tables.interior : tables.terrace || []).filter(Boolean).filter((t) => t.active);

    // Single tables
    for (const table of zoneTables) {
      if (table.seats >= partySize && isTableFree(table, z)) {
        available.push({ ...table, zone: z, combined: false, tableIds: [table.id], combinedNames: null });
      }
    }

    // Combined tables (pairs of combinable tables)
    if (available.length === 0 || available.every((a) => a.seats > partySize + 2)) {
      const combinables = zoneTables.filter((t) => t.combinable && isTableFree(t, z));
      for (let a = 0; a < combinables.length; a++) {
        for (let b = a + 1; b < combinables.length; b++) {
          const totalSeats = combinables[a].seats + combinables[b].seats;
          if (totalSeats >= partySize) {
            available.push({
              id: `${combinables[a].id}+${combinables[b].id}`,
              name: `${combinables[a].name} + ${combinables[b].name}`,
              seats: totalSeats,
              shape: "rect",
              zone: z,
              combined: true,
              tableIds: [combinables[a].id, combinables[b].id],
              combinedNames: `${combinables[a].name} + ${combinables[b].name}`,
            });
          }
        }
      }
    }
  }

  // Sort by efficiency: smallest waste (seats - partySize), prefer single over combined
  return available.sort((a, b) => {
    const wasteA = a.seats - partySize;
    const wasteB = b.seats - partySize;
    // Prefer single tables over combined
    if (a.combined !== b.combined) return a.combined ? 1 : -1;
    // Then by waste (less waste = better fit)
    return wasteA - wasteB;
  });
}

function isTerraceActive(tables, dateStr) {
  const ts = tables.terraceSuspension;
  if (!ts) return true;
  // Master closed toggle
  if (ts.closed) return false;
  // Check closure rules
  const closures = ts.closures || [];
  for (const c of closures) {
    if (c.type === "day" && c.date === dateStr) return false;
    if (c.type === "period" && c.startDate && c.endDate && dateStr >= c.startDate && dateStr <= c.endDate) return false;
  }
  // Legacy support
  if (ts.mode === "closed") return false;
  if (ts.mode === "close-day" && ts.startDate === dateStr) return false;
  if (ts.mode === "close-period" && ts.startDate && ts.endDate && dateStr >= ts.startDate && dateStr <= ts.endDate) return false;
  if (ts.mode === "permanent" && ts.fromDate && dateStr >= ts.fromDate) return false;
  if (ts.mode === "interval" && ts.startDate && ts.endDate && dateStr >= ts.startDate && dateStr <= ts.endDate) return false;
  return true;
}

// SVG Table Icon with chairs — dynamic sizing based on seat count
function TableIcon({ shape = "square", seats = 4, size = 64, active = true, selected = false, combinable = false }) {
  // Fixed viewBox for ALL shapes — ensures uniform card size
  const V = 60; // viewBox is always 60x60
  const chairR = 3; // fixed chair radius
  const fillTable = selected ? "var(--olive)" : active ? "var(--cream-dark)" : "#e5e5e5";
  const fillChair = selected ? "var(--olive-light)" : active ? "var(--warm-gray)" : "#ccc";
  const strokeTable = selected ? "var(--olive-dark)" : active ? "var(--warm-gray)" : "#ccc";
  const cx = V / 2, cy = V / 2;

  const chairEls = [];

  if (shape === "round") {
    const tableR = Math.min(14, 8 + seats * 0.8);
    const ringR = tableR + 6;
    for (let i = 0; i < seats; i++) {
      const a = (i / seats) * Math.PI * 2 - Math.PI / 2;
      chairEls.push(<circle key={i} cx={cx + Math.cos(a) * ringR} cy={cy + Math.sin(a) * ringR} r={chairR} fill={fillChair} />);
    }
    return (
      <svg width={size} height={size} viewBox={`0 0 ${V} ${V}`}>
        {chairEls}
        <circle cx={cx} cy={cy} r={tableR} fill={fillTable} stroke={strokeTable} strokeWidth={1} />
        {combinable && <circle cx={cx} cy={cy} r={tableR * 0.4} fill="none" stroke={strokeTable} strokeWidth={0.7} strokeDasharray="2 1.5" />}
      </svg>
    );
  }

  if (shape === "rect") {
    const topN = Math.ceil(seats / 2);
    const botN = Math.floor(seats / 2);
    const tw = Math.min(40, 12 + topN * 6);
    const th = 10;
    const tx = (V - tw) / 2, ty = (V - th) / 2;
    for (let i = 0; i < topN; i++) chairEls.push(<circle key={`t${i}`} cx={tx + (tw / (topN + 1)) * (i + 1)} cy={ty - 6} r={chairR} fill={fillChair} />);
    for (let i = 0; i < botN; i++) chairEls.push(<circle key={`b${i}`} cx={tx + (tw / (botN + 1)) * (i + 1)} cy={ty + th + 6} r={chairR} fill={fillChair} />);
    return (
      <svg width={size} height={size} viewBox={`0 0 ${V} ${V}`}>
        {chairEls}
        <rect x={tx} y={ty} width={tw} height={th} rx={2.5} fill={fillTable} stroke={strokeTable} strokeWidth={1} />
        {combinable && <line x1={V / 2} y1={ty + 2} x2={V / 2} y2={ty + th - 2} stroke={strokeTable} strokeWidth={0.7} strokeDasharray="2 1.5" />}
      </svg>
    );
  }

  // square
  const perSide = Math.ceil(seats / 4);
  const sideLen = Math.min(24, 10 + perSide * 5);
  const stx = (V - sideLen) / 2, sty = (V - sideLen) / 2;
  let rem = seats;
  const sides = [
    (i, n) => ({ x: stx + (sideLen / (n + 1)) * (i + 1), y: sty - 6 }),
    (i, n) => ({ x: stx + sideLen + 6, y: sty + (sideLen / (n + 1)) * (i + 1) }),
    (i, n) => ({ x: stx + (sideLen / (n + 1)) * (i + 1), y: sty + sideLen + 6 }),
    (i, n) => ({ x: stx - 6, y: sty + (sideLen / (n + 1)) * (i + 1) }),
  ];
  for (let side = 0; side < 4 && rem > 0; side++) {
    const cnt = Math.min(perSide, rem);
    for (let i = 0; i < cnt; i++) {
      const p = sides[side](i, cnt);
      chairEls.push(<circle key={`s${side}c${i}`} cx={p.x} cy={p.y} r={chairR} fill={fillChair} />);
    }
    rem -= cnt;
  }

  return (
    <svg width={size} height={size} viewBox={`0 0 ${V} ${V}`}>
      {chairEls}
      <rect x={stx} y={sty} width={sideLen} height={sideLen} rx={2.5} fill={fillTable} stroke={strokeTable} strokeWidth={1} />
      {combinable && <line x1={stx + 2} y1={V / 2} x2={stx + sideLen - 2} y2={V / 2} stroke={strokeTable} strokeWidth={0.7} strokeDasharray="2 1.5" />}
    </svg>
  );
}

function hasAvailability(date, time, partySize, zone, tables, reservations, settings) {
  return getAvailableTablesForSlot(date, time, partySize, zone, tables, reservations, settings).length > 0;
}

// Polaroid-style photo frame
const TikTokIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 00-.79-.05A6.34 6.34 0 003.15 15.2a6.34 6.34 0 0010.86 4.46V13.2a8.16 8.16 0 005.58 2.2V12a4.85 4.85 0 01-2.58-.75 4.87 4.87 0 01-1.42-1.38V6.69z"/></svg>
);
const FacebookIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
);

function SocialLinks({ socials, size = 18, color = "currentColor", gap = 12 }) {
  if (!socials) return null;
  return (
    <div style={{ display: "flex", alignItems: "center", gap }}>
      {socials.instagram && (
        <a href={socials.instagram} target="_blank" rel="noreferrer" style={{ color, opacity: 0.7, transition: "opacity 0.2s" }} onMouseEnter={e => e.target.style.opacity = 1} onMouseLeave={e => e.target.style.opacity = 0.7}>
          <Instagram size={size} />
        </a>
      )}
      {socials.tiktok && (
        <a href={socials.tiktok} target="_blank" rel="noreferrer" style={{ color, opacity: 0.7, transition: "opacity 0.2s" }} onMouseEnter={e => e.target.style.opacity = 1} onMouseLeave={e => e.target.style.opacity = 0.7}>
          <TikTokIcon size={size} />
        </a>
      )}
      {socials.facebook && (
        <a href={socials.facebook} target="_blank" rel="noreferrer" style={{ color, opacity: 0.7, transition: "opacity 0.2s" }} onMouseEnter={e => e.target.style.opacity = 1} onMouseLeave={e => e.target.style.opacity = 0.7}>
          <FacebookIcon size={size} />
        </a>
      )}
    </div>
  );
}

function Polaroid({ src, caption, rotation = 0, className = "", style = {}, placeholder, emoji }) {
  return (
    <div className={`inline-block polaroid-jiggle ${className}`} style={{ "--rot": `${rotation}deg`, ...style }}>
      <div className="bg-white p-2 pb-8 shadow-lg" style={{ width: 160 }}>
        {src ? (
          <img src={src} alt={caption || ""} className="w-full aspect-square object-cover" />
        ) : (
          <div className="w-full aspect-square flex items-center justify-center" style={{ backgroundColor: placeholder || "var(--cream-dark)" }}>
            <span style={{ fontSize: 48 }}>{emoji || "📷"}</span>
          </div>
        )}
        {caption && <p className="text-center mt-2 text-xs" style={{ fontFamily: "var(--font-accent)", color: "var(--warm-gray)", fontSize: 13 }}>{caption}</p>}
      </div>
    </div>
  );
}

// Photo icon for menu items — click to see photo in polaroid modal
function PhotoButton({ src, name }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center rounded-full transition"
        style={{ width: 20, height: 20, backgroundColor: "var(--olive)", opacity: src ? 0.4 : 0.15, verticalAlign: "middle", marginLeft: 6, cursor: "pointer" }}
        title="Vezi fotografia">
        <Camera size={11} color="white" />
      </button>
      {open && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 9998, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }} onClick={() => setOpen(false)}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }} />
          <div className="anim-scale-in" onClick={(e) => e.stopPropagation()} style={{ position: "relative" }}>
            <div className="bg-white p-3 pb-10 shadow-2xl polaroid-jiggle" style={{ maxWidth: 400, minWidth: 300, "--rot": `${-2 + Math.random() * 4}deg` }}>
              {src ? (
                <img src={src} alt={name} className="w-full aspect-square object-cover" />
              ) : (
                <div className="w-full aspect-square flex items-center justify-center" style={{ backgroundColor: "var(--cream)" }}>
                  <div className="text-center">
                    <span style={{ fontSize: 56 }}>📸</span>
                    <p className="text-sm mt-2" style={{ color: "var(--olive)", opacity: 0.4 }}>Poză în curând</p>
                  </div>
                </div>
              )}
              <p className="text-center mt-3" style={{ fontFamily: "var(--font-accent)", color: "var(--warm-gray)", fontSize: 18 }}>{name}</p>
            </div>
            <button onClick={() => setOpen(false)} className="absolute -top-3 -right-3 w-8 h-8 rounded-full flex items-center justify-center bg-white shadow-lg">
              <X size={16} style={{ color: "var(--charcoal)" }} />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

// ============================================================
// BADGE COMPONENT
// ============================================================
function Badge({ type }) {
  const config = {
    vegan: { label: "Vegan", bg: "#E8F0D8", color: "#4A5D23" },
    spicy: { label: "Spicy", bg: "#FDE8E0", color: "#C4533A" },
    new: { label: "Nou", bg: "#E8ECD8", color: "#4A5D23" },
    "gluten-free": { label: "GF", bg: "#F0EDE4", color: "#8A8475" },
  };
  const c = config[type] || config.new;
  return (
    <span className="inline-block px-2 py-0.5 rounded-full text-xs font-medium" style={{ backgroundColor: c.bg, color: c.color, fontFamily: "var(--font-body)" }}>
      {c.label}
    </span>
  );
}

// ============================================================
// TOAST / NOTIFICATION
// ============================================================
function Toast({ message, type = "success", onClose }) {
  useEffect(() => {
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className="fixed top-4 right-4 z-[9999] animate-slideIn" style={{ animation: "slideIn 0.3s ease" }}>
      <div className="flex items-center gap-3 px-5 py-3 rounded-2xl shadow-lg" style={{
        backgroundColor: type === "success" ? "#E8F0D8" : type === "error" ? "#FDE8E0" : "#F0EDE4",
        color: type === "success" ? "#4A5D23" : type === "error" ? "#C4533A" : "#2C2C2C",
        fontFamily: "var(--font-body)"
      }}>
        {type === "success" ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
        <span className="text-sm font-medium">{message}</span>
        <button onClick={onClose} className="ml-2 opacity-60 hover:opacity-100"><X size={14} /></button>
      </div>
    </div>
  );
}

// ============================================================
// MODAL COMPONENT
// ============================================================
function Modal({ isOpen, onClose, title, children, wide, priority }) {
  if (!isOpen) return null;
  return (
    <div className={`fixed inset-0 ${priority ? "z-[1100]" : "z-[999]"} flex items-center justify-center p-4`}>
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative rounded-3xl shadow-2xl max-h-[90vh] overflow-y-auto ${wide ? "w-full max-w-2xl" : "w-full max-w-md"}`} style={{ backgroundColor: "var(--white)" }}>
        <div className="sticky top-0 flex items-center justify-between p-5 pb-3 border-b" style={{ borderColor: "var(--cream-dark)", backgroundColor: "var(--white)", borderRadius: "24px 24px 0 0", zIndex: 1 }}>
          <h3 className="text-lg font-bold" style={{ fontFamily: "var(--font-display)", color: "var(--olive)" }}>{title}</h3>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 transition"><X size={18} /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

// ============================================================
// INPUT COMPONENTS
// ============================================================
function Input({ label, ...props }) {
  return (
    <div className="mb-3">
      {label && <label className="block text-sm font-medium mb-1" style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)" }}>{label}</label>}
      <input {...props} className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition ${props.className || ""}`}
        style={{ borderColor: "var(--cream-dark)", backgroundColor: "var(--cream)", fontFamily: "var(--font-body)", color: "var(--charcoal)", ...props.style }}
        onFocus={(e) => { e.target.style.borderColor = "var(--olive)"; props.onFocus?.(e); }}
        onBlur={(e) => { e.target.style.borderColor = "var(--cream-dark)"; props.onBlur?.(e); }}
      />
    </div>
  );
}

function Select({ label, options, ...props }) {
  return (
    <div className="mb-3">
      {label && <label className="block text-sm font-medium mb-1" style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)" }}>{label}</label>}
      <select {...props} className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition appearance-none ${props.className || ""}`}
        style={{ borderColor: "var(--cream-dark)", backgroundColor: "var(--cream)", fontFamily: "var(--font-body)", color: "var(--charcoal)", ...props.style }}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

function Textarea({ label, ...props }) {
  return (
    <div className="mb-3">
      {label && <label className="block text-sm font-medium mb-1" style={{ color: "var(--charcoal)", fontFamily: "var(--font-body)" }}>{label}</label>}
      <textarea {...props} className={`w-full px-4 py-2.5 rounded-xl border text-sm outline-none transition resize-none ${props.className || ""}`}
        style={{ borderColor: "var(--cream-dark)", backgroundColor: "var(--cream)", fontFamily: "var(--font-body)", color: "var(--charcoal)", minHeight: 80, ...props.style }}
        onFocus={(e) => { e.target.style.borderColor = "var(--olive)"; }}
        onBlur={(e) => { e.target.style.borderColor = "var(--cream-dark)"; }}
      />
    </div>
  );
}

function Btn({ children, variant = "primary", size = "md", ...props }) {
  const base = "inline-flex items-center justify-center gap-2 font-medium rounded-3xl transition-all duration-200 whitespace-nowrap";
  const sizes = { sm: "px-3 py-1.5 text-xs", md: "px-5 py-2.5 text-sm", lg: "px-8 py-3.5 text-base" };
  const variants = {
    primary: { backgroundColor: "var(--olive)", color: "#fff" },
    secondary: { backgroundColor: "var(--cream-dark)", color: "var(--olive)" },
    ghost: { backgroundColor: "transparent", color: "var(--olive)" },
    danger: { backgroundColor: "#FDE8E0", color: "var(--error)" },
  };
  return (
    <button {...props} className={`${base} ${sizes[size]} ${props.className || ""}`}
      style={{ ...variants[variant], fontFamily: "var(--font-body)", ...props.style }}
      onMouseEnter={(e) => { if (variant === "primary") e.target.style.backgroundColor = "var(--olive-dark)"; }}
      onMouseLeave={(e) => { if (variant === "primary") e.target.style.backgroundColor = "var(--olive)"; }}>
      {children}
    </button>
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <label className="flex items-center gap-2 cursor-pointer select-none">
      <div className="relative w-10 h-5 rounded-full transition-colors" style={{ backgroundColor: checked ? "var(--olive)" : "var(--cream-dark)" }} onClick={() => onChange(!checked)}>
        <div className="absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform" style={{ left: checked ? 20 : 2 }} />
      </div>
      {label && <span className="text-sm" style={{ fontFamily: "var(--font-body)", color: "var(--charcoal)" }}>{label}</span>}
    </label>
  );
}

// Inline confirm delete button: click once = "Sigur?", click again = delete
// Validate that time slots don't overlap within a day
function validateSlotsNoOverlap(slots) {
  if (!slots || slots.length <= 1) return { valid: true };
  const sorted = slots
    .map((s, i) => ({ ...s, idx: i }))
    .filter((s) => s.open && s.close)
    .sort((a, b) => timeToMin(a.open) - timeToMin(b.open));
  for (let i = 1; i < sorted.length; i++) {
    if (timeToMin(sorted[i].open) < timeToMin(sorted[i - 1].close)) {
      return { valid: false, msg: `Intervalele ${sorted[i - 1].open}–${sorted[i - 1].close} și ${sorted[i].open}–${sorted[i].close} se suprapun` };
    }
  }
  return { valid: true };
}

function ConfirmDeleteBtn({ onConfirm, size = 12, title = "Șterge interval" }) {
  const [confirming, setConfirming] = useState(false);
  useEffect(() => {
    if (confirming) {
      const t = setTimeout(() => setConfirming(false), 3000);
      return () => clearTimeout(t);
    }
  }, [confirming]);
  if (confirming) {
    return (
      <button onClick={(e) => { e.stopPropagation(); onConfirm(); setConfirming(false); }}
        className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-semibold transition-all"
        style={{ backgroundColor: "var(--error)", color: "white" }}>
        Sigur?
      </button>
    );
  }
  return (
    <button onClick={(e) => { e.stopPropagation(); setConfirming(true); }}
      className="p-1 rounded-lg hover:bg-red-50 transition" style={{ color: "var(--error)" }} title={title}>
      <Trash2 size={size} />
    </button>
  );
}

// ============================================================
// MAIN APP
// ============================================================
export default function JASUApp() {
  const [loaded, setLoaded] = useState(false);
  const [page, setPage] = useState("home");
  const [toast, setToast] = useState(null);

  // Data state
  const [content, setContent] = useState(DEFAULT_CONTENT);
  const [menu, setMenu] = useState(DEFAULT_MENU);
  const [specials, setSpecials] = useState(DEFAULT_SPECIALS);
  const [tables, setTables] = useState(DEFAULT_TABLES);
  const [reservations, setReservations] = useState([]);
  const [hours, setHours] = useState(DEFAULT_HOURS);
  const [credentials, setCredentials] = useState(DEFAULT_CREDENTIALS);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [clientOverrides, setClientOverrides] = useState({});

  // Auth
  const [authAdmin, setAuthAdmin] = useState(false);
  const [authRes, setAuthRes] = useState(false);
  const [scheduleAlert, setScheduleAlert] = useState(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type, key: Date.now() });
  }, []);

  // Load all data
  useEffect(() => {
    (async () => {
      const [c, m, sp, t, r, h, cr, s, co] = await Promise.all([
        loadData(STORAGE_KEYS.content, DEFAULT_CONTENT),
        loadData(STORAGE_KEYS.menu, DEFAULT_MENU),
        loadData(STORAGE_KEYS.specials, DEFAULT_SPECIALS),
        loadData(STORAGE_KEYS.tables, DEFAULT_TABLES),
        loadData(STORAGE_KEYS.reservations, []),
        loadData(STORAGE_KEYS.hours, DEFAULT_HOURS),
        loadData(STORAGE_KEYS.credentials, DEFAULT_CREDENTIALS),
        loadData(STORAGE_KEYS.settings, DEFAULT_SETTINGS),
        loadData(STORAGE_KEYS.clients, {}),
      ]);
      setContent({ ...c, contact: { ...c.contact, socials: c.contact?.socials || DEFAULT_CONTENT.contact.socials } });
      // Force menu reset if old format (no weight field on items)
      const menuNeedsReset = !m?.items?.[0]?.weight && m?.items?.length > 0;
      setMenu(menuNeedsReset ? DEFAULT_MENU : m);
      if (menuNeedsReset) save(STORAGE_KEYS.menu, DEFAULT_MENU);
      // Force specials reset if old format
      const specialsNeedReset = sp?.length > 0 && !sp[0]?.weight;
      setSpecials(specialsNeedReset ? DEFAULT_SPECIALS : sp);
      if (specialsNeedReset) save(STORAGE_KEYS.specials, DEFAULT_SPECIALS);
      // Clean tables data: strip nulls, migrate old terraceSuspended boolean
      const cleanTables = {
        ...t,
        interior: (t.interior || []).filter(Boolean),
        terrace: (t.terrace || []).filter(Boolean),
        terraceSuspension: t.terraceSuspension || (t.terraceSuspended ? { mode: "permanent", fromDate: toDateStr(new Date()) } : { mode: "active" }),
      };
      setTables(cleanTables);
      // Seed reservations if empty or too few (demo data)
      const loadedRes = (r && r.length > 2) ? r : generateSeedReservations();
      
      // Clean stale programAffected flags — only keep if reservation genuinely doesn't fit in schedule
      const todayStr = toDateStr(new Date());
      const cleanedRes = loadedRes.map((res) => {
        if (!res.programAffected) return res;
        // Past or terminal status — clear flag
        if (res.date < todayStr || ["cancelled", "completed", "noshow"].includes(res.status)) return { ...res, programAffected: false };
        // Check if it actually fits in current hours
        const dayIdx = getDayIndex(res.date);
        const effHours = resolveHoursForDate(h, res.date);
        const daySchedule = normalizeDay(effHours);
        if (!daySchedule || daySchedule.closed) return res; // day closed = genuinely affected, keep flag
        const resMin = timeToMin(res.time);
        const resEnd = getReservationEndMin(resMin, res.duration || 90);
        const fits = daySchedule.slots?.some((s) => resMin >= timeToMin(s.open) && resEnd <= timeToMin(s.close));
        if (fits) return { ...res, programAffected: false }; // fits fine, clear stale flag
        return res;
      });
      setReservations(cleanedRes);
      if (!r || r.length <= 2) save(STORAGE_KEYS.reservations, cleanedRes);
      else if (cleanedRes !== loadedRes) save(STORAGE_KEYS.reservations, cleanedRes);
      // Ensure hours are in new format with base + overrides
      let loadedHours = h;
      if (Array.isArray(h)) {
        loadedHours = { base: h, overrides: [] };
      }
      if (!loadedHours.base) loadedHours = { base: DEFAULT_HOURS, overrides: [] };
      // Seed demo overrides if none exist
      if (!loadedHours.overrides?.length) {
        const d1 = new Date(); d1.setDate(d1.getDate() + 2);
        const d2 = new Date(); d2.setDate(d2.getDate() + 4);
        const ds1 = toDateStr(d1);
        const ds2 = toDateStr(d2);
        const closedSchedule = DEFAULT_HOURS.map((day) => ({ ...normalizeDay(day) }));
        const modifiedSchedule = DEFAULT_HOURS.map((day) => ({ ...normalizeDay(day) }));
        // Close the day that matches d1
        closedSchedule[getDayIndex(ds1)] = { closed: true, slots: [] };
        // Modify hours for d2's day
        modifiedSchedule[getDayIndex(ds2)] = { closed: false, slots: [{ open: "12:00", close: "18:00" }] };
        loadedHours.overrides = [
          { id: "demo-1", label: "Zi liberă echipă", startDate: ds1, endDate: ds1, schedule: closedSchedule },
          { id: "demo-2", label: "Program redus", startDate: ds2, endDate: ds2, schedule: modifiedSchedule },
        ];
        save(STORAGE_KEYS.hours, loadedHours);
      }
      setHours(loadedHours); setCredentials(cr); setSettings(s); setClientOverrides(co || {});
      setLoaded(true);
    })();
  }, []);

  // Save helpers
  const save = useCallback(async (key, data) => {
    await saveData(key, data);
  }, []);

  const updateContent = useCallback((c) => { setContent(c); save(STORAGE_KEYS.content, c); }, [save]);
  const updateMenu = useCallback((m) => { setMenu(m); save(STORAGE_KEYS.menu, m); }, [save]);
  const updateSpecials = useCallback((s) => { setSpecials(s); save(STORAGE_KEYS.specials, s); }, [save]);
  const updateTables = useCallback((t) => { setTables(t); save(STORAGE_KEYS.tables, t); }, [save]);
  const updateReservations = useCallback((r) => { setReservations(r); save(STORAGE_KEYS.reservations, r); }, [save]);
  const updateHours = useCallback((h) => { setHours(h); save(STORAGE_KEYS.hours, h); }, [save]);
  const updateCredentials = useCallback((c) => { setCredentials(c); save(STORAGE_KEYS.credentials, c); }, [save]);
  const updateSettings = useCallback((s) => { setSettings(s); save(STORAGE_KEYS.settings, s); }, [save]);
  const updateClientOverrides = useCallback((c) => { setClientOverrides(c); save(STORAGE_KEYS.clients, c); }, [save]);

  // Scroll to top on page change
  useEffect(() => { window.scrollTo?.(0, 0); }, [page]);

  // Schedule alert — detect exceptions in next 7 days, show popup once
  useEffect(() => {
    if (!loaded || scheduleAlert !== null) return;
    const overrides = hours?.overrides || [];
    if (!overrides.length) return;
    const exceptions = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date();
      date.setDate(date.getDate() + d);
      const ds = toDateStr(date);
      const dayIdx = getDayIndex(ds);
      for (let i = overrides.length - 1; i >= 0; i--) {
        const ov = overrides[i];
        const ovEnd = ov.endDate || ov.startDate;
        if (ds >= ov.startDate && ds <= ovEnd) {
          const ovDay = normalizeDay(ov.schedule[dayIdx]);
          const baseDay = normalizeDay(resolveBaseHours(hours)[dayIdx]);
          if (JSON.stringify(ovDay) !== JSON.stringify(baseDay)) {
            exceptions.push({
              date: ds, label: formatDate(ds), dayName: DAYS[dayIdx],
              closed: ovDay?.closed,
              hours: ovDay?.closed ? "Închis" : ovDay?.slots?.map(s => `${s.open}–${s.close}`).join(", ") || "Închis",
            });
          }
          break;
        }
      }
    }
    if (exceptions.length > 0) setScheduleAlert(exceptions);
  }, [loaded, hours]);

  const isPublicPage = ["home", "about", "menu", "reserve", "contact"].includes(page);
  const isResPage = page.startsWith("res-") && page !== "res-login";

  if (!loaded) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: "var(--cream)" }}>
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-2" style={{ fontFamily: "var(--font-display)", color: "var(--olive)" }}>JASU</h1>
          <div className="w-8 h-8 border-2 rounded-full animate-spin mx-auto" style={{ borderColor: "var(--cream-dark)", borderTopColor: "var(--olive)" }} />
        </div>
      </div>
    );
  }

  return (
    <div style={{
      "--cream": "#E8E4D9", "--cream-dark": "#DDD9CE", "--olive": "#4b573e", "--olive-dark": "#3A4A1C",
      "--olive-light": "#6B7F3A", "--charcoal": "#2C2C2C", "--warm-gray": "#8A8475", "--white": "#FFFDF8",
      "--error": "#C4533A", "--success": "#5A7D2B",
      "--font-display": "'Playfair Display', Georgia, serif",
      "--font-body": "'DM Sans', system-ui, sans-serif",
      "--font-accent": "'Caveat', cursive",
      fontFamily: "var(--font-body)", color: "var(--charcoal)", backgroundColor: "var(--cream)"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700;800;900&family=DM+Sans:wght@300;400;500;600;700&family=Caveat:wght@400;500;600;700&family=Nunito:wght@900&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        html { scroll-behavior: smooth; -webkit-text-size-adjust: 100%; }
        body { overflow-x: hidden; -webkit-overflow-scrolling: touch; overscroll-behavior: none; }
        /* iOS safe areas */
        .safe-bottom { padding-bottom: env(safe-area-inset-bottom, 0px); }
        /* Prevent iOS zoom on inputs */
        input, select, textarea { font-size: 16px !important; }
        input[type="time"], input[type="date"] { font-size: 16px !important; }
        /* Fix iOS tap highlight */
        button, a { -webkit-tap-highlight-color: transparent; }
        /* Fix 100vh on mobile (address bar) */
        .min-h-screen-safe { min-height: 100vh; min-height: 100dvh; }
        /* Smooth scrolling containers on iOS */
        .scroll-ios { -webkit-overflow-scrolling: touch; overflow-y: auto; }
        /* Fix sticky on iOS */
        .ios-sticky { position: -webkit-sticky; position: sticky; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideIn { from { opacity: 0; transform: translateX(40px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes scaleIn { from { opacity: 0; transform: scale(0.95); } to { opacity: 1; transform: scale(1); } }
        @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
        .anim-fade-up { animation: fadeUp 0.6s ease forwards; }
        .anim-fade-in { animation: fadeIn 0.4s ease forwards; }
        .anim-scale-in { animation: scaleIn 0.3s ease forwards; }
        .stagger-1 { animation-delay: 0.1s; opacity: 0; }
        .stagger-2 { animation-delay: 0.2s; opacity: 0; }
        .stagger-3 { animation-delay: 0.3s; opacity: 0; }
        .stagger-4 { animation-delay: 0.4s; opacity: 0; }
        .stagger-5 { animation-delay: 0.5s; opacity: 0; }
        .hover-lift { transition: transform 0.3s ease, box-shadow 0.3s ease; }
        .hover-lift:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(0,0,0,0.08); }
        @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }
        .led-blink { animation: blink 1.2s ease-in-out infinite; }
        @keyframes jiggle { 0%, 100% { transform: rotate(var(--rot, 0deg)); } 25% { transform: rotate(calc(var(--rot, 0deg) + 1.5deg)); } 75% { transform: rotate(calc(var(--rot, 0deg) - 1.5deg)); } }
        .polaroid-jiggle { animation: jiggle 4s ease-in-out infinite; }
        input:focus, select:focus, textarea:focus { outline: none; box-shadow: 0 0 0 2px rgba(74,93,35,0.15); }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: var(--cream); }
        input[type="time"] { min-width: 100px; padding-right: 4px; }
        input[type="time"]::-webkit-calendar-picker-indicator { opacity: 0.3; cursor: pointer; margin-left: 2px; }
        ::-webkit-scrollbar-thumb { background: var(--cream-dark); border-radius: 3px; }
        ::-webkit-scrollbar-thumb:hover { background: var(--warm-gray); }
      `}</style>

      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      {/* Schedule Alert Popup — overlay at root */}
      {scheduleAlert && isPublicPage && (
        <div style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.5)", backdropFilter: "blur(4px)" }} onClick={() => setScheduleAlert(false)} />
          <div style={{ position: "relative", width: "100%", maxWidth: 380, backgroundColor: "var(--white)", boxShadow: "0 25px 50px rgba(0,0,0,0.25)" }}>
            <div style={{ padding: "20px 20px 12px", backgroundColor: "var(--olive)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <p style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.15em", color: "rgba(255,255,255,0.6)" }}>Săptămâna aceasta</p>
                  <p style={{ fontSize: 18, fontWeight: 900, color: "white", textTransform: "uppercase", marginTop: 4 }}>Program Special</p>
                </div>
                <button onClick={() => setScheduleAlert(false)} style={{ color: "rgba(255,255,255,0.6)", background: "none", border: "none", cursor: "pointer", padding: 4 }}>
                  <X size={20} />
                </button>
              </div>
            </div>
            <div style={{ padding: "20px 20px 8px" }}>
              {scheduleAlert.map((ex, i) => (
                <div key={i} style={{ marginBottom: 16, paddingBottom: 16, borderBottom: i < scheduleAlert.length - 1 ? "1px solid var(--cream-dark)" : "none" }}>
                  <p style={{ fontSize: 16, fontWeight: 700, color: "var(--olive)", marginBottom: 4 }}>{ex.label}</p>
                  <p style={{ fontSize: 22, fontWeight: 900, color: ex.closed ? "var(--error)" : "var(--olive)", textTransform: "uppercase" }}>{ex.hours}</p>
                </div>
              ))}
            </div>
            <div style={{ padding: "0 20px 20px" }}>
              <button onClick={() => setScheduleAlert(false)} style={{ width: "100%", padding: "12px 0", fontSize: 12, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", backgroundColor: "var(--olive)", color: "white", border: "none", cursor: "pointer" }}>
                Am înțeles
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Access Bar - visible on public pages */}
      {isPublicPage && (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
          <button onClick={() => setPage("admin-login")}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl shadow-lg text-xs font-medium transition-all hover:scale-105"
            style={{ backgroundColor: "var(--olive)", color: "white", fontFamily: "var(--font-body)" }}>
            <Settings size={14} /> Admin
          </button>
          <button onClick={() => setPage("res-login")}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl shadow-lg text-xs font-medium transition-all hover:scale-105"
            style={{ backgroundColor: "var(--charcoal)", color: "white", fontFamily: "var(--font-body)" }}>
            <CalendarCheck size={14} /> Staff Rezervări
          </button>
        </div>
      )}

      {isPublicPage && <PublicSite page={page} setPage={setPage} content={content} menu={menu} specials={specials} hours={hours} tables={tables} reservations={reservations} settings={settings} updateReservations={updateReservations} showToast={showToast} />}
      {page === "admin-login" && <AdminLogin credentials={credentials} onSuccess={() => { setAuthAdmin(true); setPage("admin"); }} setPage={setPage} />}
      {page === "res-login" && <ResLogin credentials={credentials} onSuccess={() => { setAuthRes(true); setPage("res-dashboard"); }} setPage={setPage} />}
      {page.startsWith("admin") && page !== "admin-login" && authAdmin && (
        <AdminPanel page={page} setPage={setPage} content={content} updateContent={updateContent} menu={menu} updateMenu={updateMenu} specials={specials} updateSpecials={updateSpecials} hours={hours} updateHours={updateHours} settings={settings} updateSettings={updateSettings} credentials={credentials} updateCredentials={updateCredentials} tables={tables} updateTables={updateTables} showToast={showToast} onLogout={() => { setAuthAdmin(false); setPage("home"); }} />
      )}
      {isResPage && authRes && (
        <ResPanel page={page} setPage={setPage} tables={tables} updateTables={updateTables} reservations={reservations} updateReservations={updateReservations} hours={hours} updateHours={updateHours} settings={settings} updateSettings={updateSettings} clientOverrides={clientOverrides} updateClientOverrides={updateClientOverrides} showToast={showToast} onLogout={() => { setAuthRes(false); setPage("home"); }} />
      )}
    </div>
  );
}

// ============================================================
// PUBLIC SITE
// ============================================================
// ============================================================
// NEWS TICKER — auto-populated from specials + schedule changes
// ============================================================
function NewsTicker({ specials, hours }) {
  const items = useMemo(() => {
    const feed = [];
    const todayIdx = getTodayDayIndex();
    const todayStr = toDateStr(new Date());

    // Today's specials
    const todaySpecials = specials.filter((s) => s.active && s.days?.includes(todayIdx));
    todaySpecials.forEach((s) => {
      feed.push(`🔥 Special azi: ${s.name} — ${s.price} lei`);
    });

    // Upcoming specials (next 3 days)
    for (let d = 1; d <= 3; d++) {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + d);
      const futureIdx = DAY_MAP[futureDate.getDay()];
      const futureDayName = DAYS[futureIdx];
      const futureSpecials = specials.filter((s) => s.active && s.days?.includes(futureIdx));
      futureSpecials.forEach((s) => {
        feed.push(`⭐ ${futureDayName}: ${s.name} — ${s.price} lei`);
      });
    }

    // Schedule exceptions (overrides) in next 14 days
    const overrides = hours?.overrides || [];
    overrides.forEach((ov) => {
      if (!ov.startDate) return;
      const end = ov.endDate || ov.startDate;
      if (end < todayStr) return; // past
      const start = ov.startDate > todayStr ? ov.startDate : todayStr;
      // Check first date in range for closed days
      for (let i = 0; i < 14; i++) {
        const d = new Date();
        d.setDate(d.getDate() + i);
        const ds = toDateStr(d);
        if (ds < start || ds > end) continue;
        const dayIdx = DAY_MAP[d.getDay()];
        const daySchedule = normalizeDay(ov.schedule[dayIdx]);
        if (daySchedule?.closed) {
          feed.push(`📌 ${formatDate(ds)} — Închis`);
        } else if (daySchedule?.slots?.length) {
          const hrs = daySchedule.slots.map((s) => `${s.open}–${s.close}`).join(", ");
          feed.push(`⏰ ${formatDate(ds)} — Program special: ${hrs}`);
        }
        if (feed.length > 10) break;
      }
    });

    // Fallback messages if nothing dynamic
    if (feed.length === 0) {
      feed.push(
        "🍔 Ingrediente proaspete, rețete bold, vibe honest",
        "📍 Rezervă o masă — locuri limitate în weekend",
        "✨ Meniu nou în fiecare sezon",
      );
    }

    return feed;
  }, [specials, hours]);

  // Duplicate items for seamless loop
  const doubled = [...items, ...items];

  return (
    <div className="overflow-hidden whitespace-nowrap" style={{ backgroundColor: "var(--olive)", color: "white", height: 40 }}>
      <style>{`
        @keyframes ticker { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        .ticker-track { display: inline-flex; animation: ticker ${items.length * 6}s linear infinite; }
        .ticker-track:hover { animation-play-state: paused; }
      `}</style>
      <div className="h-full flex items-center">
        <div className="ticker-track">
          {doubled.map((text, i) => (
            <span key={i} className="inline-flex items-center text-xs font-medium tracking-wide" style={{ padding: "0 24px" }}>
              <span style={{ marginRight: 24, opacity: 0.4 }}>✦</span>
              {text}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function PublicSite({ page, setPage, content, menu, specials, hours, tables, reservations, settings, updateReservations, showToast }) {
  const [mobileMenu, setMobileMenu] = useState(false);

  const nav = [
    { id: "home", label: "Acasă" },
    { id: "about", label: "Despre" },
    { id: "menu", label: "Meniu" },
    { id: "reserve", label: "Rezervă" },
    { id: "contact", label: "Contact" },
  ];

  // Grouped hours for footer
  const groupedHours = (() => {
    const base = resolveBaseHours(hours);
    const groups = [];
    let i = 0;
    while (i < base.length) {
      const cur = formatDayHours(base[i]);
      let j = i;
      while (j < base.length - 1 && formatDayHours(base[j + 1]) === cur) j++;
      groups.push({ label: i === j ? DAYS_SHORT[i] : `${DAYS_SHORT[i]}–${DAYS_SHORT[j]}`, hours: cur });
      i = j + 1;
    }
    return groups;
  })();

  return (
    <div className="min-h-screen" style={{ backgroundColor: "var(--cream)" }}>
      {/* NAVBAR — minimal */}
      <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-md" style={{ backgroundColor: "rgba(245,240,232,0.95)", borderBottom: "1px solid var(--cream-dark)" }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-14">
          <button onClick={() => setPage("home")}>
            <JasuLogo height={28} />
          </button>
          <div className="hidden md:flex items-center gap-6">
            {nav.filter(n => n.id !== "reserve").map((n) => (
              <button key={n.id} onClick={() => setPage(n.id)} className="text-sm font-semibold transition"
                style={{ color: page === n.id ? "var(--olive)" : "var(--warm-gray)" }}>
                {n.label}
              </button>
            ))}
            <button onClick={() => setPage("reserve")} className="px-5 py-2 text-xs font-bold uppercase tracking-wider transition"
              style={{ backgroundColor: "var(--olive)", color: "white" }}>
              Rezervă
            </button>
          </div>
          <button className="md:hidden p-2" style={{ color: "var(--olive)" }} onClick={() => setMobileMenu(!mobileMenu)}>
            {mobileMenu ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {mobileMenu && (
          <div className="md:hidden px-4 py-4 space-y-1" style={{ backgroundColor: "var(--cream)", borderTop: "1px solid var(--cream-dark)" }}>
            {nav.filter(n => n.id !== "reserve").map((n) => (
              <button key={n.id} onClick={() => { setPage(n.id); setMobileMenu(false); }}
                className="block w-full text-left px-3 py-2.5 text-sm font-bold uppercase tracking-wider"
                style={{ color: page === n.id ? "var(--olive)" : "var(--charcoal)" }}>
                {n.label}
              </button>
            ))}
            <button onClick={() => { setPage("reserve"); setMobileMenu(false); }}
              className="block w-full text-center px-3 py-3 mt-2 text-sm font-bold uppercase tracking-wider"
              style={{ backgroundColor: "var(--olive)", color: "white" }}>
              Rezervă o Masă
            </button>
          </div>
        )}
      </nav>

      <div className="pt-14">
        {page === "home" && <HomePage content={content} specials={specials} menu={menu} hours={hours} setPage={setPage} />}
        {page === "about" && <AboutPage content={content} />}
        {page === "menu" && <MenuPage menu={menu} specials={specials} />}
        {page === "reserve" && <ReservePage hours={hours} tables={tables} reservations={reservations} settings={settings} updateReservations={updateReservations} showToast={showToast} />}
        {page === "contact" && <ContactPage content={content} hours={hours} />}
      </div>

      {/* FOOTER */}
      <footer className="py-10 px-6" style={{ backgroundColor: "var(--olive)", color: "white" }}>
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-10 mb-8">
            <div>
              <JasuLogo height={28} color="white" />
              <p className="text-sm opacity-50 mt-2 mb-6">{content.hero.tagline}</p>
              <h4 className="text-xs font-bold uppercase tracking-widest mb-3 opacity-40">Orar</h4>
              {groupedHours.map((g, i) => (
                <div key={i} className="flex justify-between text-sm opacity-80 py-0.5" style={{ maxWidth: 240 }}>
                  <span className="font-medium">{g.label}</span>
                  <span>{g.hours}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-col justify-end items-end">
              <div className="text-right">
                <h4 className="text-xs font-bold uppercase tracking-widest mb-3 opacity-40">Contact</h4>
                <div className="space-y-3 text-sm opacity-80">
                  <div className="flex items-center justify-end gap-2"><MapPin size={14} /> {content.contact.address}</div>
                  <div className="flex items-center justify-end gap-2"><Phone size={14} /> {content.contact.phone}</div>
                  <div className="flex items-center justify-end gap-2"><Mail size={14} /> {content.contact.email}</div>
                </div>
                <div className="flex justify-end mt-4">
                  <SocialLinks socials={content.contact.socials} size={18} color="white" gap={16} />
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-white/15 pt-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs opacity-30">
            <span>© {new Date().getFullYear()} JASU. Toate drepturile rezervate.</span>
            <div className="flex gap-4">
              <button onClick={() => setPage("admin-login")} className="hover:opacity-100 transition">Admin</button>
              <button onClick={() => setPage("res-login")} className="hover:opacity-100 transition">Staff</button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

// ============================================================
// HOME PAGE — editorial, bold
// ============================================================
function HomePage({ content, specials, menu, hours, setPage }) {
  const todayIdx = getTodayDayIndex();
  const todaySpecials = specials.filter((s) => s.active && s.days?.includes(todayIdx));

  return (
    <div>
      {/* HERO — big logo, minimal */}
      <section className="relative flex items-center justify-center overflow-hidden" style={{ minHeight: "85vh", backgroundColor: "var(--cream)" }}>
        {/* Watermark */}
        <div className="absolute top-0 right-0 h-full pointer-events-none" style={{ width: 300, opacity: 0.04 }}>
          <div className="sticky top-0 h-screen flex items-center justify-center">
            <div style={{ transform: "rotate(90deg)", transformOrigin: "center" }}>
              <JasuLogo height={280} color="var(--olive)" />
            </div>
          </div>
        </div>
        {/* Decorative polaroids */}
        <div className="absolute inset-0 pointer-events-none hidden md:block">
          {[
            { top: "8%", left: "4%", rot: -7, emoji: "🍔", caption: "Smash it!", bg: "#DDD9CE" },
            { top: "55%", right: "3%", rot: 5, emoji: "🧀", caption: "Cheese pulls", bg: "#D9D5CA" },
            { bottom: "10%", left: "6%", rot: 3, emoji: "🔥", caption: "Fresh off grill", bg: "#DDD5C5" },
          ].map((pos, i) => {
            const g = content.gallery?.[i];
            return <Polaroid key={i} src={g?.url || ""} caption={g?.url ? g.caption : pos.caption}
              rotation={pos.rot} placeholder={pos.bg} emoji={pos.emoji}
              className="absolute" style={{ top: pos.top, left: pos.left, right: pos.right, bottom: pos.bottom, opacity: 0.85, animationDelay: `${i * 1.3}s` }} />;
          })}
        </div>
        <div className="relative z-10 text-center px-6 max-w-3xl mx-auto">
          <div className="mb-8">
            <JasuLogo height={120} className="mx-auto" style={{ maxWidth: "70vw" }} />
          </div>
          <p className="text-xl md:text-2xl font-bold mb-3" style={{ fontFamily: "var(--font-display)", color: "var(--olive)" }}>
            {content.hero.subtitle}
          </p>
          <p className="text-base mb-10" style={{ color: "var(--warm-gray)" }}>
            {content.hero.tagline}
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <button onClick={() => setPage("menu")} className="px-8 py-3 text-sm font-bold uppercase tracking-widest transition"
              style={{ backgroundColor: "var(--olive)", color: "white", borderRadius: 0 }}>
              Vezi Meniul
            </button>
            <button onClick={() => setPage("reserve")} className="px-8 py-3 text-sm font-bold uppercase tracking-widest transition"
              style={{ border: "2px solid var(--olive)", color: "var(--olive)", borderRadius: 0, backgroundColor: "transparent" }}>
              Rezervă
            </button>
          </div>
        </div>
      </section>

      {/* NEWS TICKER */}
      <NewsTicker specials={specials} hours={hours} />

      {/* ABOUT TEASER — editorial */}
      <section className="py-20 px-6" style={{ backgroundColor: "var(--white)" }}>
        <div className="max-w-3xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-[0.3em] mb-6" style={{ color: "var(--olive-light)" }}>Povestea</p>
          <p className="text-2xl md:text-3xl leading-relaxed mb-8" style={{ fontFamily: "var(--font-display)", color: "var(--charcoal)", fontWeight: 400 }}>
            {content.about.story.slice(0, 200)}...
          </p>
          <button onClick={() => setPage("about")} className="text-sm font-bold uppercase tracking-widest transition" style={{ color: "var(--olive)", borderBottom: "2px solid var(--olive)", paddingBottom: 2 }}>
            Citește mai mult
          </button>
        </div>
      </section>

      {/* SPECIALS — if any */}
      {todaySpecials.length > 0 && (
        <section className="py-20 px-6" style={{ backgroundColor: "var(--cream)" }}>
          <div className="max-w-5xl mx-auto">
            <p className="text-xs font-bold uppercase tracking-[0.3em] mb-2" style={{ color: "var(--olive-light)" }}>
              {DAYS[todayIdx]}
            </p>
            <h2 className="text-3xl md:text-4xl font-black uppercase mb-10" style={{ fontFamily: "var(--font-display)", color: "var(--olive)" }}>
              Specials
            </h2>
            <div className="space-y-6">
              {todaySpecials.map((item) => (
                <div key={item.id} className="flex items-baseline justify-between gap-4 pb-4" style={{ borderBottom: "1px solid var(--cream-dark)" }}>
                  <div>
                    <h3 className="font-black uppercase text-lg" style={{ color: "var(--olive)" }}>{item.name}</h3>
                    <p className="text-sm mt-1" style={{ color: "var(--warm-gray)" }}>{item.description}</p>
                  </div>
                  <span className="font-black text-lg whitespace-nowrap" style={{ color: "var(--olive)" }}>{item.price} lei</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-20 px-6" style={{ backgroundColor: "var(--olive)" }}>
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-black uppercase mb-4 text-white" style={{ fontFamily: "var(--font-display)" }}>Hai la masă</h2>
          <p className="mb-8 opacity-60 text-white text-lg">
            Rezervă o masă și bucură-te de cel mai bun burger din oraș
          </p>
          <button onClick={() => setPage("reserve")} className="px-10 py-3 text-sm font-bold uppercase tracking-widest transition"
            style={{ backgroundColor: "white", color: "var(--olive)", borderRadius: 0 }}>
            Rezervă Acum
          </button>
        </div>
      </section>
    </div>
  );
}

// ============================================================
// ABOUT PAGE
// ============================================================
function AboutPage({ content }) {
  const icons = { leaf: Leaf, flame: Flame, users: Users };
  return (
    <section className="relative min-h-screen overflow-hidden" style={{ backgroundColor: "var(--cream)" }}>
      {/* Watermark */}
      <div className="absolute top-0 right-0 h-full pointer-events-none" style={{ width: 300, opacity: 0.06 }}>
        <div className="sticky top-0 h-screen flex items-center justify-center">
          <div style={{ transform: "rotate(90deg)", transformOrigin: "center" }}>
            <JasuLogo height={260} color="var(--olive)" />
          </div>
        </div>
      </div>

      <div className="relative z-10 py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-lg font-bold uppercase tracking-wider mb-10" style={{ color: "var(--olive)" }}>Despre Noi</h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-8 mb-12">
            <div>
              <p className="text-base leading-relaxed" style={{ color: "var(--olive)", opacity: 0.7, lineHeight: 1.8 }}>
                {content.about.story}
              </p>
            </div>
            <div>
              <div className="mb-8">
                <p className="font-black uppercase" style={{ color: "var(--olive)", fontSize: 15 }}>{content.about.ownerName}</p>
                <p className="text-sm" style={{ color: "var(--olive)", opacity: 0.5 }}>{content.about.ownerRole}</p>
              </div>

              {content.about.values.map((v, i) => {
                const Icon = icons[v.icon] || Leaf;
                return (
                  <div key={i} className="mb-5">
                    <p style={{ color: "var(--olive)", lineHeight: 1.4 }}>
                      <Icon size={14} style={{ display: "inline", verticalAlign: "middle", marginRight: 6, opacity: 0.5 }} />
                      <span className="font-black uppercase" style={{ fontSize: 14 }}>{v.title}</span>
                    </p>
                    <p className="text-sm" style={{ color: "var(--olive)", opacity: 0.6 }}>{v.text}</p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-16">
            <p className="text-xs" style={{ color: "var(--olive)", opacity: 0.35 }}>Un loc unde fiecare masă contează.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// MENU PAGE
// ============================================================
function MenuPage({ menu, specials }) {
  const [activeCategory, setActiveCategory] = useState("all");
  const todayIdx = getTodayDayIndex();
  const todaySpecials = specials.filter((s) => s.active && s.days?.includes(todayIdx));
  const categories = menu.categories.sort((a, b) => a.order - b.order);
  const allItems = menu.items.filter((i) => i.active).sort((a, b) => a.order - b.order);
  const filteredItems = activeCategory === "all" ? allItems : allItems.filter((i) => i.categoryId === activeCategory);

  const MenuItem = ({ item }) => (
    <div className="mb-6">
      <p style={{ color: "var(--olive)", lineHeight: 1.4 }}>
        <span className="font-black uppercase tracking-wide" style={{ fontSize: 15 }}>{item.name}</span>
        {item.weight && <span className="font-normal" style={{ fontSize: 11, opacity: 0.5, margin: "0 4px" }}>{item.weight}</span>}
        <span className="font-black" style={{ fontSize: 15 }}> {item.price} lei</span>
        <PhotoButton src={item.image} name={item.name} />
      </p>
      {item.description && (
        <p className="text-sm" style={{ color: "var(--olive)", opacity: 0.6 }}>{item.description}</p>
      )}
      {item.addons && (
        <p className="text-xs font-bold" style={{ color: "var(--olive)", opacity: 0.5 }}>{item.addons}</p>
      )}
    </div>
  );

  return (
    <section className="relative min-h-screen overflow-hidden" style={{ backgroundColor: "var(--cream)" }}>
      {/* Watermark — Jasu logo rotated */}
      <div className="absolute top-0 right-0 h-full pointer-events-none" style={{ width: 300, opacity: 0.06 }}>
        <div className="sticky top-0 h-screen flex items-center justify-center">
          <div style={{ transform: "rotate(90deg)", transformOrigin: "center" }}>
            <JasuLogo height={260} color="var(--olive)" />
          </div>
        </div>
      </div>

      <div className="relative z-10 py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-lg font-bold uppercase tracking-wider mb-6 text-center" style={{ color: "var(--olive)" }}>Food Menu</h1>

          {/* Category filters */}
          <div className="flex items-center justify-center gap-3 mb-10 flex-wrap">
            <button onClick={() => setActiveCategory("all")}
              className="text-xs font-bold uppercase tracking-widest pb-1 transition"
              style={{ color: activeCategory === "all" ? "var(--olive)" : "var(--warm-gray)", borderBottom: activeCategory === "all" ? "2px solid var(--olive)" : "2px solid transparent" }}>
              Toate
            </button>
            {categories.map((cat) => (
              <button key={cat.id} onClick={() => setActiveCategory(cat.id)}
                className="text-xs font-bold uppercase tracking-widest pb-1 transition"
                style={{ color: activeCategory === cat.id ? "var(--olive)" : "var(--warm-gray)", borderBottom: activeCategory === cat.id ? "2px solid var(--olive)" : "2px solid transparent" }}>
                {cat.name}
              </button>
            ))}
          </div>

          {/* Specials */}
          {todaySpecials.length > 0 && activeCategory === "all" && (
            <div className="mb-8 text-center">
              <p className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: "var(--olive)", opacity: 0.5 }}>
                ★ Specials — {DAYS[todayIdx]}
              </p>
              <div className="max-w-lg mx-auto">
                {todaySpecials.map((item) => <MenuItem key={item.id} item={item} />)}
              </div>
              <div className="max-w-md mx-auto my-6" style={{ borderBottom: "1px solid var(--cream-dark)" }} />
            </div>
          )}

          {/* Menu items — two columns on desktop, centered */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-0">
            {filteredItems.map((item) => <MenuItem key={item.id} item={item} />)}
          </div>

          <div className="mt-16 text-center space-y-1">
            <p className="text-xs" style={{ color: "var(--olive)", opacity: 0.35 }}>Meniul se va schimba periodic, nu vă atașați de niciun produs.</p>
            <p className="text-xs" style={{ color: "var(--olive)", opacity: 0.35 }}>Vă rugăm să anunțați ospătarul dacă aveți cerințe speciale sau alergii.</p>
            <p className="text-xs" style={{ color: "var(--olive)", opacity: 0.35 }}>Vom încerca întotdeauna să adaptăm sau să oferim alternative.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// RESERVE PAGE
// ============================================================
function ReservePage({ hours, tables, reservations, settings, updateReservations, showToast }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ date: "", time: "", partySize: 2, zone: "any", name: "", email: "", phone: "", notes: "" });
  const [availableSlots, setAvailableSlots] = useState([]);
  const [selectedTable, setSelectedTable] = useState(null);
  const [checking, setChecking] = useState(false);
  const [confirmed, setConfirmed] = useState(null);

  const today = toDateStr(new Date());
  const maxDate = toDateStr(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000));

  // When date changes, compute available slots
  useEffect(() => {
    if (!form.date) return;
    const dayHours = normalizeDay(resolveHoursForDate(hours, form.date));
    if (!dayHours || dayHours.closed || !dayHours.slots?.length) {
      setAvailableSlots([]);
      return;
    }
    const slots = getAvailableSlots(form.date, hours, settings, reservations, tables);
    let available = slots.filter((slot) => hasAvailability(form.date, slot, form.partySize, form.zone, tables, reservations, settings));
    const todayStr = toDateStr(new Date());
    if (form.date === todayStr) {
      const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
      available = available.filter((slot) => timeToMin(slot) >= nowMin);
    }
    if (form.date < todayStr) available = [];
    setAvailableSlots(available);
  }, [form.date, form.partySize, form.zone, hours, reservations, tables, settings]);

  const isClosedDay = form.date && normalizeDay(resolveHoursForDate(hours, form.date))?.closed;

  const handleSubmit = () => {
    setChecking(true);
    // Check if within 60 min of closing
    const dh = normalizeDay(resolveHoursForDate(hours, form.date));
    if (dh && dh.slots?.length) {
      const lastClose = Math.max(...dh.slots.map((s) => timeToMin(s.close)));
      if (timeToMin(form.time) > lastClose - 60) {
        showToast("Ne pare rău, nu acceptăm rezervări cu mai puțin de 1 oră înainte de închidere.", "error");
        setChecking(false); return;
      }
    }
    // Re-check availability (in case something changed)
    const avail = getAvailableTablesForSlot(form.date, form.time, form.partySize, form.zone, tables, reservations, settings);
    if (avail.length === 0) {
      showToast("Ne pare rău, intervalul selectat nu mai este disponibil. Te rugăm să alegi altul.", "error");
      setChecking(false);
      setStep(1);
      return;
    }

    const table = avail[0];
    const reservation = {
      id: generateId(),
      date: form.date,
      time: form.time,
      partySize: form.partySize,
      zone: table.zone,
      tableId: table.combined ? table.tableIds[0] : table.id,
      tableIds: table.tableIds || [table.id],
      tableName: table.name,
      name: form.name,
      email: form.email,
      phone: form.phone,
      notes: form.notes,
      status: "pending",
      source: "website",
      duration: settings.reservationDuration,
      createdAt: new Date().toISOString(),
    };

    const updated = [...reservations, reservation];
    updateReservations(updated);
    setConfirmed(reservation);
    setChecking(false);
    setStep(4);
    showToast("Rezervare trimisă! Vei primi confirmare în curând.");
  };

  if (step === 4 && confirmed) {
    return (
      <section className="py-20 px-4 min-h-screen" style={{ backgroundColor: "var(--cream)" }}>
        <div className="max-w-md mx-auto text-center anim-scale-in">
          <div className="w-16 h-16 flex items-center justify-center mx-auto mb-6" style={{ backgroundColor: "var(--olive)" }}>
            <CheckCircle size={32} style={{ color: "white" }} />
          </div>
          <h2 className="text-lg font-bold uppercase tracking-wider mb-3" style={{ color: "var(--olive)" }}>Rezervare Trimisă!</h2>
          <div className="p-6 mb-6 text-left" style={{ backgroundColor: "var(--white)" }}>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span style={{ color: "var(--warm-gray)" }}>Nume</span><span className="font-medium">{confirmed.name}</span></div>
              <div className="flex justify-between"><span style={{ color: "var(--warm-gray)" }}>Data</span><span className="font-medium">{formatDate(confirmed.date)}</span></div>
              <div className="flex justify-between"><span style={{ color: "var(--warm-gray)" }}>Ora</span><span className="font-medium">{confirmed.time}</span></div>
              <div className="flex justify-between"><span style={{ color: "var(--warm-gray)" }}>Persoane</span><span className="font-medium">{confirmed.partySize}</span></div>
              <div className="flex justify-between"><span style={{ color: "var(--warm-gray)" }}>Zona</span><span className="font-medium">{confirmed.zone === "interior" ? "Interior" : "Terasă"}</span></div>
              <div className="flex justify-between"><span style={{ color: "var(--warm-gray)" }}>Masa</span><span className="font-medium">{confirmed.tableName}</span></div>
            </div>
          </div>
          <p className="text-sm mb-6" style={{ color: "var(--warm-gray)" }}>Rezervarea ta a fost trimisă și este în așteptare. Vei primi confirmare în curând. Te așteptăm!</p>
          <Btn onClick={() => { setStep(1); setForm({ date: "", time: "", partySize: 2, zone: "any", name: "", email: "", phone: "", notes: "" }); setConfirmed(null); }}>
            Rezervare Nouă
          </Btn>
        </div>
      </section>
    );
  }

  return (
    <section className="relative py-16 px-6 min-h-screen overflow-hidden" style={{ backgroundColor: "var(--cream)" }}>
      {/* Watermark */}
      <div className="absolute top-0 right-0 h-full pointer-events-none" style={{ width: 300, opacity: 0.06 }}>
        <div className="sticky top-0 h-screen flex items-center justify-center">
          <div style={{ transform: "rotate(90deg)", transformOrigin: "center" }}>
            <JasuLogo height={260} color="var(--olive)" />
          </div>
        </div>
      </div>
      <div className="relative z-10 max-w-lg mx-auto">
        <h1 className="text-lg font-bold uppercase tracking-wider mb-2" style={{ color: "var(--olive)" }}>Rezervă o Masă</h1>
        <p className="text-sm mb-8" style={{ color: "var(--olive)", opacity: 0.5 }}>Pasul {step} din 3</p>

        {/* Step 1: Date & Time */}
        {step === 1 && (
          <div className="anim-fade-up">
            <p className="font-black uppercase text-sm mb-4" style={{ color: "var(--olive)" }}>Alege data și ora</p>

              <Input label="Data" type="date" value={form.date} min={today} max={maxDate} onChange={(e) => setForm({ ...form, date: e.target.value, time: "" })} />

              {isClosedDay && (
                <div className="flex items-center gap-2 p-3 rounded-xl mb-3 text-sm" style={{ backgroundColor: "#FDE8E0", color: "var(--error)" }}>
                  <AlertCircle size={16} /> Suntem închiși în această zi.
                </div>
              )}

              <div className="grid grid-cols-2 gap-3 mb-3">
                <Select label="Persoane" value={form.partySize} onChange={(e) => setForm({ ...form, partySize: parseInt(e.target.value) })}
                  options={Array.from({ length: settings.maxPartySize }, (_, i) => ({ value: i + 1, label: `${i + 1} ${i === 0 ? "persoană" : "persoane"}` }))} />
                <Select label="Preferință zonă" value={form.zone} onChange={(e) => setForm({ ...form, zone: e.target.value })}
                  options={[
                    { value: "any", label: "Oriunde" },
                    { value: "interior", label: "Interior" },
                    ...(isTerraceActive(tables, form.date || toDateStr(new Date())) ? [{ value: "terrace", label: "Terasă" }] : []),
                  ]} />
              </div>

              {form.date && !isClosedDay && (
                <>
                  <label className="block text-sm font-medium mb-2" style={{ color: "var(--charcoal)" }}>Ore disponibile</label>
                  {availableSlots.length === 0 ? (
                    <div className="text-center py-6 rounded-xl" style={{ backgroundColor: "var(--white)" }}>
                      <p className="text-sm" style={{ color: "var(--warm-gray)" }}>Nu sunt locuri disponibile pentru selecția curentă.</p>
                      <p className="text-xs mt-1" style={{ color: "var(--warm-gray)" }}>Încearcă altă zi, alt număr de persoane sau altă zonă.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                      {availableSlots.map((slot) => (
                        <button key={slot} onClick={() => setForm({ ...form, time: slot })}
                          className="py-2.5 rounded-xl text-sm font-medium transition-all"
                          style={{
                            backgroundColor: form.time === slot ? "var(--olive)" : "var(--white)",
                            color: form.time === slot ? "white" : "var(--charcoal)",
                            border: form.time === slot ? "none" : "1px solid var(--cream-dark)"
                          }}>
                          {slot}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}

              <div className="mt-6 flex justify-end">
                <Btn disabled={!form.date || !form.time} onClick={() => setStep(2)} style={{ opacity: (!form.date || !form.time) ? 0.5 : 1 }}>
                  Continuă <ChevronRight size={16} />
                </Btn>
              </div>
          </div>
        )}

        {/* Step 2: Contact Details */}
        {step === 2 && (
          <div className="anim-fade-up">
            <p className="font-black uppercase text-sm mb-4" style={{ color: "var(--olive)" }}>Datele tale</p>

            <div className="flex items-center gap-3 mb-6 pb-4" style={{ borderBottom: "1px solid var(--cream-dark)" }}>
                <span className="text-sm" style={{ color: "var(--olive)", opacity: 0.6 }}>{formatDate(form.date)} · {form.time} · {form.partySize} pers</span>
                <button onClick={() => setStep(1)} className="text-xs font-bold" style={{ color: "var(--olive)", opacity: 0.5 }}>Modifică</button>
            </div>

              <Input label="Nume *" type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Numele tău" />
              <Input label="Email *" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@exemplu.ro" />
              <Input label="Telefon *" type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+40 7xx xxx xxx" />
              <Textarea label="Observații (opțional)" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Aniversare, preferințe loc, alergii..." />

              <div className="mt-4 flex justify-between">
                <Btn variant="ghost" onClick={() => setStep(1)}><ChevronLeft size={16} /> Înapoi</Btn>
                <Btn disabled={!form.name || !form.email || !form.phone} onClick={() => setStep(3)} style={{ opacity: (!form.name || !form.email || !form.phone) ? 0.5 : 1 }}>
                  Verifică <ChevronRight size={16} />
                </Btn>
              </div>
          </div>
        )}

        {/* Step 3: Confirm */}
        {step === 3 && (
          <div className="anim-fade-up">
            <p className="font-black uppercase text-sm mb-4" style={{ color: "var(--olive)" }}>Confirmă rezervarea</p>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between text-sm"><span style={{ color: "var(--olive)", opacity: 0.5 }}>Data</span><span className="font-medium" style={{ color: "var(--olive)" }}>{formatDate(form.date)}</span></div>
                <div className="flex justify-between text-sm"><span style={{ color: "var(--olive)", opacity: 0.5 }}>Ora</span><span className="font-medium" style={{ color: "var(--olive)" }}>{form.time}</span></div>
                <div className="flex justify-between text-sm"><span style={{ color: "var(--olive)", opacity: 0.5 }}>Persoane</span><span className="font-medium" style={{ color: "var(--olive)" }}>{form.partySize}</span></div>
                <div className="flex justify-between text-sm"><span style={{ color: "var(--olive)", opacity: 0.5 }}>Zona</span><span className="font-medium" style={{ color: "var(--olive)" }}>{form.zone === "any" ? "Oriunde disponibil" : form.zone === "interior" ? "Interior" : "Terasă"}</span></div>
                <div className="my-3" style={{ borderTop: "1px solid var(--cream-dark)" }} />
                <div className="flex justify-between text-sm"><span style={{ color: "var(--olive)", opacity: 0.5 }}>Nume</span><span className="font-medium" style={{ color: "var(--olive)" }}>{form.name}</span></div>
                <div className="flex justify-between text-sm"><span style={{ color: "var(--olive)", opacity: 0.5 }}>Email</span><span className="font-medium" style={{ color: "var(--olive)" }}>{form.email}</span></div>
                <div className="flex justify-between text-sm"><span style={{ color: "var(--olive)", opacity: 0.5 }}>Telefon</span><span className="font-medium" style={{ color: "var(--olive)" }}>{form.phone}</span></div>
                {form.notes && <div className="flex justify-between text-sm"><span style={{ color: "var(--olive)", opacity: 0.5 }}>Notă</span><span className="font-medium" style={{ color: "var(--olive)" }}>{form.notes}</span></div>}
              </div>

              <div className="flex justify-between">
                <Btn variant="ghost" onClick={() => setStep(2)}><ChevronLeft size={16} /> Înapoi</Btn>
                <Btn onClick={handleSubmit} disabled={checking}>
                  {checking ? <RefreshCw size={16} className="animate-spin" /> : <Check size={16} />}
                  {checking ? "Se verifică..." : "Confirmă Rezervarea"}
                </Btn>
              </div>
          </div>
        )}
      </div>
    </section>
  );
}

// ============================================================
// CONTACT PAGE
// ============================================================
function ContactPage({ content, hours }) {
  // Find upcoming schedule exceptions (next 30 days)
  const upcomingExceptions = useMemo(() => {
    const todayStr = toDateStr(new Date());
    const exceptions = [];
    const overrides = hours?.overrides || [];
    for (let d = 0; d < 30; d++) {
      const date = new Date();
      date.setDate(date.getDate() + d);
      const ds = toDateStr(date);
      const dayIdx = getDayIndex(ds);
      // Check if any override applies
      for (let i = overrides.length - 1; i >= 0; i--) {
        const ov = overrides[i];
        const ovEnd = ov.endDate || ov.startDate;
        if (ds >= ov.startDate && ds <= ovEnd) {
          const ovDay = normalizeDay(ov.schedule[dayIdx]);
          const baseDay = normalizeDay(resolveBaseHours(hours)[dayIdx]);
          // Compare with base — only show if different
          if (JSON.stringify(ovDay) !== JSON.stringify(baseDay)) {
            exceptions.push({
              date: ds,
              label: formatDate(ds),
              closed: ovDay?.closed,
              hours: ovDay?.closed ? "Închis" : ovDay?.slots?.map(s => `${s.open}–${s.close}`).join(", ") || "Închis",
            });
          }
          break;
        }
      }
    }
    return exceptions;
  }, [hours]);

  return (
    <section className="relative min-h-screen overflow-hidden" style={{ backgroundColor: "var(--cream)" }}>
      {/* Watermark */}
      <div className="absolute top-0 right-0 h-full pointer-events-none" style={{ width: 300, opacity: 0.06 }}>
        <div className="sticky top-0 h-screen flex items-center justify-center">
          <div style={{ transform: "rotate(90deg)", transformOrigin: "center" }}>
            <JasuLogo height={260} color="var(--olive)" />
          </div>
        </div>
      </div>

      <div className="relative z-10 py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-lg font-bold uppercase tracking-wider mb-10" style={{ color: "var(--olive)" }}>Contact</h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-10">
            {/* Left: Contact info */}
            <div>
              <p className="text-xs font-bold uppercase tracking-widest mb-5" style={{ color: "var(--olive)", opacity: 0.45 }}>Unde ne găsești</p>

              <div className="mb-5">
                <p className="font-black uppercase" style={{ color: "var(--olive)", fontSize: 15 }}>Adresă</p>
                <p className="text-sm" style={{ color: "var(--olive)", opacity: 0.6 }}>{content.contact.address}</p>
              </div>
              <div className="mb-5">
                <p className="font-black uppercase" style={{ color: "var(--olive)", fontSize: 15 }}>Telefon</p>
                <p className="text-sm" style={{ color: "var(--olive)", opacity: 0.6 }}>{content.contact.phone}</p>
              </div>
              <div className="mb-5">
                <p className="font-black uppercase" style={{ color: "var(--olive)", fontSize: 15 }}>Email</p>
                <p className="text-sm" style={{ color: "var(--olive)", opacity: 0.6 }}>{content.contact.email}</p>
              </div>
              {content.contact.mapsEmbed && (
                <a href={content.contact.mapsEmbed} target="_blank" rel="noreferrer"
                  className="inline-block text-xs font-bold uppercase tracking-wider mt-2"
                  style={{ color: "var(--olive)", opacity: 0.5 }}>
                  Deschide în Google Maps →
                </a>
              )}

              <div className="mt-6">
                <p className="text-xs font-bold uppercase tracking-widest mb-3" style={{ color: "var(--olive)", opacity: 0.45 }}>Social</p>
                <SocialLinks socials={content.contact.socials} size={20} color="var(--olive)" gap={16} />
              </div>
            </div>

            {/* Right: Program */}
            <div>
              <p className="text-xs font-bold uppercase tracking-widest mb-5" style={{ color: "var(--olive)", opacity: 0.45 }}>Program</p>

              {resolveBaseHours(hours).map((h, i) => (
                <div key={i} className="mb-3">
                  <p style={{ color: "var(--olive)", lineHeight: 1.4 }}>
                    <span className="font-black uppercase" style={{ fontSize: 14 }}>{DAYS[i]}</span>
                    <span className="font-normal" style={{ fontSize: 11, opacity: 0.5, margin: "0 6px" }}>·</span>
                    <span className="font-bold" style={{ fontSize: 14, opacity: h.closed ? 0.4 : 1 }}>{formatDayHours(h)}</span>
                  </p>
                </div>
              ))}

              {/* Upcoming exceptions */}
              {upcomingExceptions.length > 0 && (
                <div className="mt-8">
                  <p className="text-xs font-bold uppercase tracking-widest mb-4" style={{ color: "var(--olive)", opacity: 0.45 }}>Program Special</p>
                  {upcomingExceptions.map((ex, i) => (
                    <div key={i} className="mb-3">
                      <p style={{ color: "var(--olive)", lineHeight: 1.4 }}>
                        <span className="font-black uppercase" style={{ fontSize: 14 }}>{ex.label}</span>
                        <span className="font-normal" style={{ fontSize: 11, opacity: 0.5, margin: "0 6px" }}>·</span>
                        <span className="font-bold" style={{ fontSize: 14, color: ex.closed ? "var(--error)" : "var(--olive)" }}>{ex.hours}</span>
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="mt-16">
            <p className="text-xs" style={{ color: "var(--olive)", opacity: 0.35 }}>Vă rugăm să rezervați în avans pentru weekend.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

// ============================================================
// LOGIN SCREENS
// ============================================================
function AdminLogin({ credentials, onSuccess, setPage }) {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");

  const handleLogin = () => {
    if (user === credentials.admin.user && pass === credentials.admin.pass) {
      onSuccess();
    } else {
      setError("Credențiale incorecte");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6" style={{ backgroundColor: "var(--cream)" }}>
      <div className="w-full max-w-xs">
        <div className="text-center mb-8">
          <JasuLogo height={36} className="mx-auto mb-3" />
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--olive)", opacity: 0.5 }}>Admin Panel</p>
        </div>
        <div className="p-6" style={{ backgroundColor: "var(--white)" }}>
          <Input label="Utilizator" value={user} onChange={(e) => setUser(e.target.value)} placeholder="admin" />
          <Input label="Parolă" type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="••••••" onKeyDown={(e) => e.key === "Enter" && handleLogin()} />
          {error && <p className="text-xs mb-3" style={{ color: "var(--error)" }}>{error}</p>}
          <Btn className="w-full" onClick={handleLogin}>Intră</Btn>
        </div>
        <button onClick={() => setPage("home")} className="block mx-auto mt-4 text-xs font-bold uppercase tracking-wider" style={{ color: "var(--olive)", opacity: 0.4 }}>← Înapoi la site</button>
      </div>
    </div>
  );
}

function ResLogin({ credentials, onSuccess, setPage }) {
  const [user, setUser] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState("");

  const handleLogin = () => {
    if (user === credentials.reservations.user && pass === credentials.reservations.pass) {
      onSuccess();
    } else {
      setError("Credențiale incorecte");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6" style={{ backgroundColor: "var(--cream)" }}>
      <div className="w-full max-w-xs">
        <div className="text-center mb-8">
          <JasuLogo height={36} className="mx-auto mb-3" />
          <p className="text-xs font-bold uppercase tracking-widest" style={{ color: "var(--olive)", opacity: 0.5 }}>Staff Rezervări</p>
        </div>
        <div className="p-6" style={{ backgroundColor: "var(--white)" }}>
          <Input label="Utilizator" value={user} onChange={(e) => setUser(e.target.value)} placeholder="staff" />
          <Input label="Parolă" type="password" value={pass} onChange={(e) => setPass(e.target.value)} placeholder="••••••" onKeyDown={(e) => e.key === "Enter" && handleLogin()} />
          {error && <p className="text-xs mb-3" style={{ color: "var(--error)" }}>{error}</p>}
          <Btn className="w-full" onClick={handleLogin}>Intră</Btn>
        </div>
        <button onClick={() => setPage("home")} className="block mx-auto mt-4 text-xs font-bold uppercase tracking-wider" style={{ color: "var(--olive)", opacity: 0.4 }}>← Înapoi la site</button>
      </div>
    </div>
  );
}

// ============================================================
// ADMIN PANEL
// ============================================================
function AdminPanel({ page, setPage, content, updateContent, menu, updateMenu, specials, updateSpecials, hours, updateHours, settings, updateSettings, credentials, updateCredentials, tables, updateTables, showToast, onLogout }) {
  const adminPages = [
    { id: "admin", label: "Dashboard", icon: Home },
    { id: "admin-content", label: "Conținut Site", icon: Type },
    { id: "admin-menu", label: "Meniu", icon: BookOpen },
    { id: "admin-specials", label: "Specials", icon: Star },
    { id: "admin-hours", label: "Program", icon: Clock },
    { id: "admin-settings", label: "Setări", icon: Settings },
  ];

  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: "var(--cream)" }}>
      {/* Sidebar */}
      <aside className={`fixed lg:sticky top-0 left-0 h-screen w-64 flex-shrink-0 z-40 transition-transform lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
        style={{ backgroundColor: "var(--white)", borderRight: "1px solid var(--cream-dark)" }}>
        <div className="p-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-black" style={{ fontFamily: "var(--font-display)", color: "var(--olive)" }}>JASU</h2>
            <p className="text-xs" style={{ color: "var(--warm-gray)" }}>Admin Panel</p>
          </div>
          <button className="lg:hidden" onClick={() => setSidebarOpen(false)}><X size={20} /></button>
        </div>
        <nav className="px-3 py-2">
          {adminPages.map((p) => (
            <button key={p.id} onClick={() => { setPage(p.id); setSidebarOpen(false); }}
              className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-medium mb-1 transition"
              style={{ backgroundColor: page === p.id ? "var(--cream)" : "transparent", color: page === p.id ? "var(--olive)" : "var(--charcoal)" }}>
              <p.icon size={18} />{p.label}
            </button>
          ))}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t" style={{ borderColor: "var(--cream-dark)" }}>
          <button onClick={() => setPage("home")} className="flex items-center gap-2 w-full px-4 py-2 rounded-xl text-sm mb-1 transition hover:bg-gray-50" style={{ color: "var(--warm-gray)" }}>
            <Eye size={16} /> Vezi Site-ul
          </button>
          <button onClick={onLogout} className="flex items-center gap-2 w-full px-4 py-2 rounded-xl text-sm transition hover:bg-red-50" style={{ color: "var(--error)" }}>
            <LogOut size={16} /> Deconectare
          </button>
        </div>
      </aside>

      {sidebarOpen && <div className="fixed inset-0 bg-black/30 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main Content */}
      <main className="flex-1 min-h-screen">
        <header className="sticky top-0 z-20 flex items-center gap-3 px-4 sm:px-6 h-14 backdrop-blur-md" style={{ backgroundColor: "rgba(245,240,232,0.92)", borderBottom: "1px solid var(--cream-dark)" }}>
          <button className="lg:hidden p-2 rounded-xl" style={{ color: "var(--olive)" }} onClick={() => setSidebarOpen(true)}><Menu size={20} /></button>
          <h1 className="font-bold" style={{ fontFamily: "var(--font-display)", color: "var(--olive)" }}>
            {adminPages.find((p) => p.id === page)?.label || "Admin"}
          </h1>
        </header>

        <div className="p-4 sm:p-6 max-w-4xl mx-auto">
          {page === "admin" && <AdminDashboard setPage={setPage} />}
          {page === "admin-content" && <AdminContent content={content} updateContent={updateContent} showToast={showToast} />}
          {page === "admin-menu" && <AdminMenu menu={menu} updateMenu={updateMenu} showToast={showToast} />}
          {page === "admin-specials" && <AdminSpecials specials={specials} updateSpecials={updateSpecials} menu={menu} showToast={showToast} />}
          {page === "admin-hours" && <AdminHours hours={hours} updateHours={updateHours} showToast={showToast} />}
          {page === "admin-settings" && <AdminSettings settings={settings} updateSettings={updateSettings} credentials={credentials} updateCredentials={updateCredentials} tables={tables} updateTables={updateTables} showToast={showToast} />}
        </div>
      </main>
    </div>
  );
}

function AdminDashboard({ setPage }) {
  const cards = [
    { icon: Type, label: "Editează Conținutul", desc: "Texte, imagini, informații de contact", page: "admin-content" },
    { icon: BookOpen, label: "Gestionează Meniul", desc: "Adaugă, editează sau șterge preparate", page: "admin-menu" },
    { icon: Star, label: "Specials", desc: "Configurează preparatele speciale pe zile", page: "admin-specials" },
    { icon: Clock, label: "Program", desc: "Setează orarul de funcționare", page: "admin-hours" },
    { icon: Settings, label: "Setări", desc: "Credențiale, mese, configurare generală", page: "admin-settings" },
  ];
  return (
    <div>
      <p className="text-sm mb-6" style={{ color: "var(--warm-gray)" }}>Bine ai venit! Alege ce vrei să modifici:</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {cards.map((c) => (
          <button key={c.page} onClick={() => setPage(c.page)} className="text-left p-5 rounded-2xl transition hover-lift" style={{ backgroundColor: "var(--white)", border: "1px solid var(--cream-dark)" }}>
            <c.icon size={24} style={{ color: "var(--olive)" }} className="mb-3" />
            <h3 className="font-bold mb-1" style={{ fontFamily: "var(--font-display)", color: "var(--olive)" }}>{c.label}</h3>
            <p className="text-xs" style={{ color: "var(--warm-gray)" }}>{c.desc}</p>
          </button>
        ))}
      </div>
    </div>
  );
}

// Admin Content Editor
function AdminContent({ content, updateContent, showToast }) {
  const [tab, setTab] = useState("hero");
  const [local, setLocal] = useState(content);

  useEffect(() => { setLocal(content); }, [content]);

  const handleSave = () => { updateContent(local); showToast("Conținut salvat!"); };

  const updateField = (section, field, value) => {
    setLocal((prev) => ({ ...prev, [section]: { ...prev[section], [field]: value } }));
  };

  return (
    <div>
      <div className="flex gap-2 mb-6 flex-wrap">
        {[
          { id: "hero", label: "Landing" },
          { id: "about", label: "Despre" },
          { id: "contact", label: "Contact" },
          { id: "gallery", label: "Galerie" },
        ].map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className="px-4 py-2 rounded-xl text-sm font-medium transition"
            style={{ backgroundColor: tab === t.id ? "var(--olive)" : "var(--white)", color: tab === t.id ? "white" : "var(--charcoal)" }}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="rounded-2xl p-5" style={{ backgroundColor: "var(--white)", border: "1px solid var(--cream-dark)" }}>
        {tab === "hero" && (
          <div>
            <Input label="Titlu Hero" value={local.hero.title} onChange={(e) => updateField("hero", "title", e.target.value)} />
            <Input label="Subtitlu" value={local.hero.subtitle} onChange={(e) => updateField("hero", "subtitle", e.target.value)} />
            <Input label="Tagline" value={local.hero.tagline} onChange={(e) => updateField("hero", "tagline", e.target.value)} />
            <Input label="Buton 1 (Text)" value={local.hero.cta1} onChange={(e) => updateField("hero", "cta1", e.target.value)} />
            <Input label="Buton 2 (Text)" value={local.hero.cta2} onChange={(e) => updateField("hero", "cta2", e.target.value)} />
          </div>
        )}
        {tab === "about" && (
          <div>
            <Input label="Titlu Pagină" value={local.about.title} onChange={(e) => updateField("about", "title", e.target.value)} />
            <Textarea label="Povestea JASU" value={local.about.story} onChange={(e) => updateField("about", "story", e.target.value)} style={{ minHeight: 150 }} />
            <Input label="Nume Owner" value={local.about.ownerName} onChange={(e) => updateField("about", "ownerName", e.target.value)} />
            <Input label="Rol Owner" value={local.about.ownerRole} onChange={(e) => updateField("about", "ownerRole", e.target.value)} />
            <Input label="URL Imagine Owner" value={local.about.ownerImage} onChange={(e) => updateField("about", "ownerImage", e.target.value)} placeholder="https://..." />
          </div>
        )}
        {tab === "contact" && (
          <div>
            <Input label="Adresă" value={local.contact.address} onChange={(e) => updateField("contact", "address", e.target.value)} />
            <Input label="Telefon" value={local.contact.phone} onChange={(e) => updateField("contact", "phone", e.target.value)} />
            <Input label="Email" value={local.contact.email} onChange={(e) => updateField("contact", "email", e.target.value)} />
            <Input label="Google Maps Link" value={local.contact.mapsEmbed} onChange={(e) => updateField("contact", "mapsEmbed", e.target.value)} />
            <div className="mt-4 pt-4" style={{ borderTop: "1px solid var(--cream-dark)" }}>
              <p className="text-xs font-bold uppercase tracking-wider mb-3" style={{ color: "var(--warm-gray)" }}>Social Media</p>
              <Input label="Instagram URL" value={local.contact.socials?.instagram || ""} onChange={(e) => setLocal({ ...local, contact: { ...local.contact, socials: { ...(local.contact.socials || {}), instagram: e.target.value } } })} placeholder="https://instagram.com/..." />
              <Input label="TikTok URL" value={local.contact.socials?.tiktok || ""} onChange={(e) => setLocal({ ...local, contact: { ...local.contact, socials: { ...(local.contact.socials || {}), tiktok: e.target.value } } })} placeholder="https://tiktok.com/..." />
              <Input label="Facebook URL" value={local.contact.socials?.facebook || ""} onChange={(e) => setLocal({ ...local, contact: { ...local.contact, socials: { ...(local.contact.socials || {}), facebook: e.target.value } } })} placeholder="https://facebook.com/..." />
            </div>
          </div>
        )}
        {tab === "gallery" && (
          <div>
            <p className="text-sm mb-4" style={{ color: "var(--warm-gray)" }}>Adaugă URL-uri de imagini pentru galerie:</p>
            {local.gallery.map((g, i) => (
              <div key={g.id} className="flex gap-2 items-end mb-2">
                <div className="flex-1">
                  <Input label={`Imagine ${i + 1}`} value={g.url} onChange={(e) => {
                    const gal = [...local.gallery]; gal[i] = { ...gal[i], url: e.target.value }; setLocal({ ...local, gallery: gal });
                  }} placeholder="https://..." />
                </div>
                <div className="flex-1">
                  <Input label="Caption" value={g.caption} onChange={(e) => {
                    const gal = [...local.gallery]; gal[i] = { ...gal[i], caption: e.target.value }; setLocal({ ...local, gallery: gal });
                  }} />
                </div>
              </div>
            ))}
            <Btn size="sm" variant="secondary" onClick={() => {
              setLocal({ ...local, gallery: [...local.gallery, { id: generateId(), url: "", caption: "" }] });
            }}><Plus size={14} /> Adaugă Imagine</Btn>
          </div>
        )}
      </div>

      <div className="mt-4 flex justify-end">
        <Btn onClick={handleSave}><Save size={16} /> Salvează</Btn>
      </div>
    </div>
  );
}

// Admin Menu Manager
function AdminMenu({ menu, updateMenu, showToast }) {
  const [editingItem, setEditingItem] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);
  const [showItemModal, setShowItemModal] = useState(false);

  const handleSaveItem = (item) => {
    let items;
    if (menu.items.find((i) => i.id === item.id)) {
      items = menu.items.map((i) => (i.id === item.id ? item : i));
    } else {
      items = [...menu.items, { ...item, id: generateId(), order: menu.items.length }];
    }
    updateMenu({ ...menu, items });
    setShowItemModal(false);
    setEditingItem(null);
    showToast("Preparat salvat!");
  };

  const handleDeleteItem = (id) => {
    updateMenu({ ...menu, items: menu.items.filter((i) => i.id !== id) });
    showToast("Preparat șters!", "info");
  };

  const handleSaveCategory = (cat) => {
    let categories;
    if (menu.categories.find((c) => c.id === cat.id)) {
      categories = menu.categories.map((c) => (c.id === cat.id ? cat : c));
    } else {
      categories = [...menu.categories, { ...cat, id: generateId(), order: menu.categories.length }];
    }
    updateMenu({ ...menu, categories });
    setEditingCategory(null);
    showToast("Categorie salvată!");
  };

  return (
    <div>
      {/* Categories */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold" style={{ fontFamily: "var(--font-display)", color: "var(--olive)" }}>Categorii</h3>
          <Btn size="sm" variant="secondary" onClick={() => setEditingCategory({ id: "", name: "", order: menu.categories.length })}>
            <Plus size={14} /> Categorie
          </Btn>
        </div>
        <div className="flex flex-wrap gap-2">
          {menu.categories.sort((a, b) => a.order - b.order).map((cat) => (
            <div key={cat.id} className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-sm" style={{ backgroundColor: "var(--white)", border: "1px solid var(--cream-dark)" }}>
              <span className="font-medium">{cat.name}</span>
              <button onClick={() => setEditingCategory(cat)} className="opacity-50 hover:opacity-100"><Edit3 size={12} /></button>
            </div>
          ))}
        </div>
      </div>

      {/* Items */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold" style={{ fontFamily: "var(--font-display)", color: "var(--olive)" }}>Preparate</h3>
        <Btn size="sm" onClick={() => { setEditingItem({ id: "", categoryId: menu.categories[0]?.id || "", name: "", description: "", price: 0, badges: [], active: true, image: "" }); setShowItemModal(true); }}>
          <Plus size={14} /> Preparat Nou
        </Btn>
      </div>

      {menu.categories.sort((a, b) => a.order - b.order).map((cat) => {
        const items = menu.items.filter((i) => i.categoryId === cat.id).sort((a, b) => a.order - b.order);
        if (items.length === 0) return null;
        return (
          <div key={cat.id} className="mb-6">
            <h4 className="text-sm font-semibold mb-2 uppercase tracking-wider" style={{ color: "var(--olive-light)" }}>{cat.name}</h4>
            <div className="space-y-2">
              {items.map((item) => (
                <div key={item.id} className="flex items-center gap-3 p-3 rounded-xl" style={{ backgroundColor: "var(--white)", border: "1px solid var(--cream-dark)", opacity: item.active ? 1 : 0.5 }}>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm truncate">{item.name}</span>
                      {item.badges?.map((b) => <Badge key={b} type={b} />)}
                    </div>
                    <p className="text-xs truncate" style={{ color: "var(--warm-gray)" }}>{item.description}</p>
                  </div>
                  <span className="font-bold text-sm whitespace-nowrap" style={{ color: "var(--olive)" }}>{item.price} lei</span>
                  <div className="flex gap-1">
                    <button onClick={() => { setEditingItem(item); setShowItemModal(true); }} className="p-1.5 rounded-lg hover:bg-gray-100"><Edit3 size={14} /></button>
                    <button onClick={() => handleDeleteItem(item.id)} className="p-1.5 rounded-lg hover:bg-red-50" style={{ color: "var(--error)" }}><Trash2 size={14} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* Edit Item Modal */}
      <Modal isOpen={showItemModal} onClose={() => { setShowItemModal(false); setEditingItem(null); }} title={editingItem?.id ? "Editează Preparat" : "Preparat Nou"} wide>
        {editingItem && <ItemForm item={editingItem} categories={menu.categories} onSave={handleSaveItem} onCancel={() => { setShowItemModal(false); setEditingItem(null); }} />}
      </Modal>

      {/* Edit Category Modal */}
      <Modal isOpen={!!editingCategory} onClose={() => setEditingCategory(null)} title={editingCategory?.id ? "Editează Categorie" : "Categorie Nouă"}>
        {editingCategory && (
          <div>
            <Input label="Nume Categorie" value={editingCategory.name} onChange={(e) => setEditingCategory({ ...editingCategory, name: e.target.value })} />
            <div className="flex justify-end gap-2 mt-4">
              <Btn variant="ghost" onClick={() => setEditingCategory(null)}>Anulează</Btn>
              <Btn onClick={() => handleSaveCategory(editingCategory)}>Salvează</Btn>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function ItemForm({ item, categories, onSave, onCancel }) {
  const [local, setLocal] = useState(item);
  const badgeOptions = ["vegan", "spicy", "new", "gluten-free"];

  return (
    <div>
      <Select label="Categorie" value={local.categoryId} onChange={(e) => setLocal({ ...local, categoryId: e.target.value })}
        options={categories.map((c) => ({ value: c.id, label: c.name }))} />
      <Input label="Nume" value={local.name} onChange={(e) => setLocal({ ...local, name: e.target.value })} />
      <Textarea label="Descriere" value={local.description} onChange={(e) => setLocal({ ...local, description: e.target.value })} />
      <div className="grid grid-cols-2 gap-2">
        <Input label="Preț (lei)" type="number" value={local.price} onChange={(e) => setLocal({ ...local, price: parseFloat(e.target.value) || 0 })} />
        <Input label="Gramaj" value={local.weight || ""} onChange={(e) => setLocal({ ...local, weight: e.target.value })} placeholder="ex: 360g" />
      </div>
      <Input label="Add-ons" value={local.addons || ""} onChange={(e) => setLocal({ ...local, addons: e.target.value })} placeholder="ex: (add fries 10 lei)" />
      <Input label="URL Imagine" value={local.image} onChange={(e) => setLocal({ ...local, image: e.target.value })} placeholder="https://..." />

      <div className="mb-3">
        <label className="block text-sm font-medium mb-2" style={{ color: "var(--charcoal)" }}>Badge-uri</label>
        <div className="flex gap-2 flex-wrap">
          {badgeOptions.map((b) => (
            <button key={b} onClick={() => {
              const badges = local.badges?.includes(b) ? local.badges.filter((x) => x !== b) : [...(local.badges || []), b];
              setLocal({ ...local, badges });
            }} className="px-3 py-1.5 rounded-full text-xs font-medium transition"
              style={{ backgroundColor: local.badges?.includes(b) ? "var(--olive)" : "var(--cream)", color: local.badges?.includes(b) ? "white" : "var(--charcoal)" }}>
              {b}
            </button>
          ))}
        </div>
      </div>

      <Toggle checked={local.active} onChange={(v) => setLocal({ ...local, active: v })} label="Activ (vizibil pe site)" />

      <div className="flex justify-end gap-2 mt-6">
        <Btn variant="ghost" onClick={onCancel}>Anulează</Btn>
        <Btn onClick={() => onSave(local)}><Save size={14} /> Salvează</Btn>
      </div>
    </div>
  );
}

// Admin Specials
function AdminSpecials({ specials, updateSpecials, menu, showToast }) {
  const [editing, setEditing] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const handleSave = (item) => {
    let updated;
    if (specials.find((s) => s.id === item.id)) {
      updated = specials.map((s) => (s.id === item.id ? item : s));
    } else {
      updated = [...specials, { ...item, id: generateId() }];
    }
    updateSpecials(updated);
    setShowModal(false);
    setEditing(null);
    showToast("Special salvat!");
  };

  const handleDelete = (id) => {
    updateSpecials(specials.filter((s) => s.id !== id));
    showToast("Special șters!", "info");
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm" style={{ color: "var(--warm-gray)" }}>Preparate care apar doar în anumite zile, pe lângă meniul permanent.</p>
        <Btn size="sm" onClick={() => { setEditing({ id: "", name: "", description: "", price: 0, categoryId: menu.categories[0]?.id || "", badges: [], image: "", days: [], dateRange: null, active: true }); setShowModal(true); }}>
          <Plus size={14} /> Special Nou
        </Btn>
      </div>

      <div className="space-y-3">
        {specials.map((s) => (
          <div key={s.id} className="flex items-center gap-3 p-4 rounded-2xl" style={{ backgroundColor: "var(--white)", border: "1px solid var(--cream-dark)", opacity: s.active ? 1 : 0.5 }}>
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-medium">{s.name}</span>
                <span className="font-bold text-sm" style={{ color: "var(--olive)" }}>{s.price} lei</span>
              </div>
              <p className="text-xs mb-1" style={{ color: "var(--warm-gray)" }}>{s.description}</p>
              <div className="flex gap-1 flex-wrap">
                {s.days?.map((d) => (
                  <span key={d} className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: "var(--cream)", color: "var(--olive)" }}>{DAYS_SHORT[d]}</span>
                ))}
              </div>
            </div>
            <div className="flex gap-1">
              <button onClick={() => { setEditing(s); setShowModal(true); }} className="p-1.5 rounded-lg hover:bg-gray-100"><Edit3 size={14} /></button>
              <button onClick={() => handleDelete(s.id)} className="p-1.5 rounded-lg hover:bg-red-50" style={{ color: "var(--error)" }}><Trash2 size={14} /></button>
            </div>
          </div>
        ))}
        {specials.length === 0 && <p className="text-center py-8 text-sm" style={{ color: "var(--warm-gray)" }}>Niciun special configurat.</p>}
      </div>

      <Modal isOpen={showModal} onClose={() => { setShowModal(false); setEditing(null); }} title={editing?.id ? "Editează Special" : "Special Nou"} wide>
        {editing && (
          <div>
            <Select label="Categorie" value={editing.categoryId} onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}
              options={menu.categories.map((c) => ({ value: c.id, label: c.name }))} />
            <Input label="Nume" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
            <Textarea label="Descriere" value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            <div className="grid grid-cols-2 gap-2">
              <Input label="Preț (lei)" type="number" value={editing.price} onChange={(e) => setEditing({ ...editing, price: parseFloat(e.target.value) || 0 })} />
              <Input label="Gramaj" value={editing.weight || ""} onChange={(e) => setEditing({ ...editing, weight: e.target.value })} placeholder="ex: 380g" />
            </div>
            <Input label="Add-ons" value={editing.addons || ""} onChange={(e) => setEditing({ ...editing, addons: e.target.value })} placeholder="ex: (add fries 10 lei)" />
            <Input label="URL Imagine" value={editing.image || ""} onChange={(e) => setEditing({ ...editing, image: e.target.value })} placeholder="https://..." />

            <div className="mb-4">
              <label className="block text-sm font-medium mb-2" style={{ color: "var(--charcoal)" }}>Zile disponibile</label>
              <div className="flex gap-2 flex-wrap">
                {DAYS.map((d, i) => (
                  <button key={i} onClick={() => {
                    const days = editing.days?.includes(i) ? editing.days.filter((x) => x !== i) : [...(editing.days || []), i];
                    setEditing({ ...editing, days });
                  }} className="w-10 h-10 rounded-full text-xs font-medium transition flex items-center justify-center"
                    style={{ backgroundColor: editing.days?.includes(i) ? "var(--olive)" : "var(--cream)", color: editing.days?.includes(i) ? "white" : "var(--charcoal)" }}>
                    {DAYS_SHORT[i]}
                  </button>
                ))}
              </div>
            </div>

            <Toggle checked={editing.active} onChange={(v) => setEditing({ ...editing, active: v })} label="Activ" />

            <div className="flex justify-end gap-2 mt-6">
              <Btn variant="ghost" onClick={() => { setShowModal(false); setEditing(null); }}>Anulează</Btn>
              <Btn onClick={() => handleSave(editing)}><Save size={14} /> Salvează</Btn>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

// Admin Hours (simplified - just edits base schedule, used in Admin panel)
function AdminHours({ hours, updateHours, showToast }) {
  const normalized = useMemo(() => {
    if (Array.isArray(hours)) return { base: hours.map(normalizeDay), overrides: [] };
    if (!hours.base) return { base: DEFAULT_HOURS, overrides: [] };
    return { ...hours, base: hours.base.map(normalizeDay) };
  }, [hours]);
  const [local, setLocal] = useState(normalized.base);

  useEffect(() => { setLocal(normalized.base); }, [normalized]);

  const handleSave = () => {
    for (let i = 0; i < local.length; i++) {
      const day = normalizeDay(local[i]);
      if (!day.closed && day.slots?.length > 1) {
        const check = validateSlotsNoOverlap(day.slots);
        if (!check.valid) { showToast(`${DAYS[i]}: ${check.msg}`, "error"); return; }
      }
    }
    updateHours({ ...normalized, base: local }); showToast("Program salvat!");
  };

  const updateDay = (i, updates) => {
    const updated = [...local];
    updated[i] = { ...updated[i], ...updates };
    setLocal(updated);
  };

  const addSlot = (i) => {
    const day = normalizeDay(local[i]);
    if ((day.slots?.length || 0) >= 3) return;
    updateDay(i, { slots: [...(day.slots || []), { open: "12:00", close: "15:00" }] });
  };

  const removeSlot = (i, si) => {
    const day = normalizeDay(local[i]);
    const slots = day.slots.filter((_, idx) => idx !== si);
    updateDay(i, { slots });
  };

  const updateSlot = (i, si, field, value) => {
    const day = normalizeDay(local[i]);
    const slots = [...day.slots];
    slots[si] = { ...slots[si], [field]: value };
    updateDay(i, { slots });
  };

  return (
    <div>
      <p className="text-sm mb-6" style={{ color: "var(--warm-gray)" }}>Setează orele de funcționare. Poți adăuga până la 3 intervale pe zi (ex: dimineață, prânz, seară).</p>

      <div className="space-y-3">
        {local.map((h, i) => {
          const day = normalizeDay(h);
          return (
            <div key={i} className="p-3 rounded-xl" style={{ backgroundColor: "var(--white)", border: "1px solid var(--cream-dark)" }}>
              <div className="flex items-center gap-3 mb-1">
                <span className="w-24 font-medium text-sm">{DAYS[i]}</span>
                <Toggle checked={!day.closed} onChange={(v) => updateDay(i, { closed: !v })} />
                {day.closed && <span className="text-sm" style={{ color: "var(--error)" }}>Închis</span>}
              </div>
              {!day.closed && (
                <div className="ml-24 space-y-1.5">
                  {(day.slots || []).map((slot, si) => {
                    const hasOverlap = day.slots.length > 1 && day.slots.some((other, oi) => {
                      if (oi === si || !other.open || !other.close || !slot.open || !slot.close) return false;
                      return timeToMin(slot.open) < timeToMin(other.close) && timeToMin(slot.close) > timeToMin(other.open);
                    });
                    return (
                    <div key={si} className="flex items-center gap-2" style={hasOverlap ? { padding: "2px 6px", borderRadius: 8, backgroundColor: "#FDE8E0", border: "2px solid var(--error)" } : {}}>
                      <input type="time" value={slot.open} onChange={(e) => updateSlot(i, si, "open", e.target.value)}
                        className="px-2 py-1 rounded-lg border text-sm" style={{ borderColor: "var(--cream-dark)", backgroundColor: "var(--cream)" }} />
                      <span className="text-sm" style={{ color: "var(--warm-gray)" }}>—</span>
                      <input type="time" value={slot.close} onChange={(e) => updateSlot(i, si, "close", e.target.value)}
                        className="px-2 py-1 rounded-lg border text-sm" style={{ borderColor: "var(--cream-dark)", backgroundColor: "var(--cream)" }} />
                      {day.slots.length > 1 && (
                        <ConfirmDeleteBtn onConfirm={() => removeSlot(i, si)} />
                      )}
                    </div>
                    );
                  })}
                  {(day.slots?.length || 0) < 3 && (
                    <button onClick={() => addSlot(i)} className="flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg hover:bg-gray-50" style={{ color: "var(--olive)" }}>
                      <Plus size={11} /> Adaugă interval
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-6 flex justify-end">
        <Btn onClick={handleSave}><Save size={16} /> Salvează Program</Btn>
      </div>
    </div>
  );
}

// Admin Settings
function AdminSettings({ settings, updateSettings, credentials, updateCredentials, tables, updateTables, showToast }) {
  const [localSettings, setLocalSettings] = useState(settings);
  const [localCreds, setLocalCreds] = useState(credentials);
  const [tab, setTab] = useState("general");

  return (
    <div>
      <div className="flex gap-2 mb-6 flex-wrap">
        {[{ id: "general", label: "General" }, { id: "tables", label: "Mese" }, { id: "credentials", label: "Credențiale" }].map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className="px-4 py-2 rounded-xl text-sm font-medium transition"
            style={{ backgroundColor: tab === t.id ? "var(--olive)" : "var(--white)", color: tab === t.id ? "white" : "var(--charcoal)" }}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "general" && (
        <div className="rounded-2xl p-5" style={{ backgroundColor: "var(--white)", border: "1px solid var(--cream-dark)" }}>
          <Input label="Durata rezervare (minute)" type="number" value={localSettings.reservationDuration}
            onChange={(e) => setLocalSettings({ ...localSettings, reservationDuration: parseInt(e.target.value) || 90 })} />
          <Input label="Interval sloturi (minute)" type="number" value={localSettings.slotInterval}
            onChange={(e) => setLocalSettings({ ...localSettings, slotInterval: parseInt(e.target.value) || 30 })} />
          <Input label="Grup maxim (persoane)" type="number" value={localSettings.maxPartySize}
            onChange={(e) => setLocalSettings({ ...localSettings, maxPartySize: parseInt(e.target.value) || 12 })} />
          <div className="mt-4 flex justify-end">
            <Btn onClick={() => { updateSettings(localSettings); showToast("Setări salvate!"); }}><Save size={14} /> Salvează</Btn>
          </div>
        </div>
      )}

      {tab === "tables" && <TablesManager tables={tables} updateTables={updateTables} showToast={showToast} />}

      {tab === "credentials" && (
        <div className="rounded-2xl p-5" style={{ backgroundColor: "var(--white)", border: "1px solid var(--cream-dark)" }}>
          <h4 className="font-bold mb-4 text-sm" style={{ color: "var(--olive)" }}>Admin Login</h4>
          <Input label="Utilizator" value={localCreds.admin.user} onChange={(e) => setLocalCreds({ ...localCreds, admin: { ...localCreds.admin, user: e.target.value } })} />
          <Input label="Parolă" value={localCreds.admin.pass} onChange={(e) => setLocalCreds({ ...localCreds, admin: { ...localCreds.admin, pass: e.target.value } })} />
          <hr className="my-4" style={{ borderColor: "var(--cream-dark)" }} />
          <h4 className="font-bold mb-4 text-sm" style={{ color: "var(--olive)" }}>Rezervări Staff Login</h4>
          <Input label="Utilizator" value={localCreds.reservations.user} onChange={(e) => setLocalCreds({ ...localCreds, reservations: { ...localCreds.reservations, user: e.target.value } })} />
          <Input label="Parolă" value={localCreds.reservations.pass} onChange={(e) => setLocalCreds({ ...localCreds, reservations: { ...localCreds.reservations, pass: e.target.value } })} />
          <div className="mt-4 flex justify-end">
            <Btn onClick={() => { updateCredentials(localCreds); showToast("Credențiale salvate!"); }}><Save size={14} /> Salvează</Btn>
          </div>
        </div>
      )}
    </div>
  );
}

// Tables Manager (used in both Admin and Reservations)
function TablesManager({ tables, updateTables, reservations = [], showToast }) {
  const [editingTable, setEditingTable] = useState(null);
  const [editZone, setEditZone] = useState("");
  const [showTerraceModal, setShowTerraceModal] = useState(false);
  const [terraceConfig, setTerraceConfig] = useState(() => {
    const ts = tables.terraceSuspension || {};
    return { closed: ts.closed || false, closures: ts.closures || [] };
  });
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [layoutEditZone, setLayoutEditZone] = useState(null);
  const [moveModeZone, setMoveModeZone] = useState(null);
  const [dragId, setDragId] = useState(null);

  const [gridConfig, setGridConfig] = useState({
    interior: tables.interiorGrid || { rows: 2, cols: 4 },
    terrace: tables.terraceGrid || { rows: 2, cols: 5 },
  });

  const terraceActive = isTerraceActive(tables, toDateStr(new Date()));

  const saveGrid = (zone, newRows, newCols) => {
    const key = zone === "interior" ? "interiorGrid" : "terraceGrid";
    const zoneKey = zone === "interior" ? "interior" : "terrace";
    const oldGc = gridConfig[zone];
    const oldCols = oldGc.cols;

    // Recalculate slotIndex for each table so visual position (row, col) stays the same
    const arr = (tables[zoneKey] || []).filter(Boolean);
    const updated = arr.map((t) => {
      if (t.slotIndex == null) return t;
      const oldRow = Math.floor(t.slotIndex / oldCols);
      const oldCol = t.slotIndex % oldCols;
      // If the table's position is still within new grid bounds, keep it
      if (oldRow < newRows && oldCol < newCols) {
        return { ...t, slotIndex: oldRow * newCols + oldCol };
      }
      // If out of bounds (grid shrunk), find nearest free slot
      return { ...t, slotIndex: oldRow * newCols + Math.min(oldCol, newCols - 1) };
    });

    const newConfig = { ...gridConfig, [zone]: { rows: newRows, cols: newCols } };
    setGridConfig(newConfig);
    updateTables({ ...tables, [zoneKey]: updated, [key]: { rows: newRows, cols: newCols } });
  };

  const handleSaveTerraceConfig = () => {
    updateTables({ ...tables, terraceSuspension: terraceConfig });
    setShowTerraceModal(false);
    showToast("Status terasă salvat!");
  };

  const addClosure = (type) => {
    const newClosure = type === "day"
      ? { id: generateId(), type: "day", date: toDateStr(new Date()), label: "" }
      : { id: generateId(), type: "period", startDate: toDateStr(new Date()), endDate: toDateStr(new Date(Date.now() + 7 * 86400000)), label: "" };
    setTerraceConfig({ ...terraceConfig, closures: [...terraceConfig.closures, newClosure] });
  };

  const updateClosure = (id, updates) => {
    setTerraceConfig({ ...terraceConfig, closures: terraceConfig.closures.map((c) => c.id === id ? { ...c, ...updates } : c) });
  };

  const removeClosure = (id) => {
    setTerraceConfig({ ...terraceConfig, closures: terraceConfig.closures.filter((c) => c.id !== id) });
  };

  // Build a slot map: slotIndex -> table (or null)
  const getSlotMap = (zone) => {
    const zoneKey = zone === "interior" ? "interior" : "terrace";
    const zoneTables = (tables[zoneKey] || []).filter(Boolean);
    const gc = gridConfig[zone];
    const totalSlots = gc.rows * gc.cols;
    const map = new Array(totalSlots).fill(null);

    // Assign tables to their slotIndex, or auto-assign if missing
    const assigned = new Set();
    zoneTables.forEach((t) => {
      if (t.slotIndex != null && t.slotIndex < totalSlots && !assigned.has(t.slotIndex)) {
        map[t.slotIndex] = t;
        assigned.add(t.slotIndex);
      }
    });
    // Auto-assign tables without valid slotIndex
    zoneTables.forEach((t) => {
      if (t.slotIndex == null || t.slotIndex >= totalSlots || assigned.has(t.slotIndex) && map[t.slotIndex]?.id !== t.id) {
        for (let i = 0; i < totalSlots; i++) {
          if (!map[i]) { map[i] = { ...t, slotIndex: i }; break; }
        }
      }
    });
    return map;
  };

  const handleSaveTable = (table, zone) => {
    const zoneKey = zone === "interior" ? "interior" : "terrace";
    const arr = (tables[zoneKey] || []).filter(Boolean);
    if (arr.find((t) => t.id === table.id)) {
      const updated = arr.map((t) => (t.id === table.id ? table : t));
      updateTables({ ...tables, [zoneKey]: updated });
    } else {
      // New table: find first empty slot
      const slotMap = getSlotMap(zone);
      let freeSlot = slotMap.findIndex((s) => s === null);
      if (freeSlot === -1) freeSlot = slotMap.length;
      const newTable = { ...table, id: generateId(), slotIndex: freeSlot };
      updateTables({ ...tables, [zoneKey]: [...arr, newTable] });
    }
    setEditingTable(null);
    showToast("Masa salvată!");
  };

  const handleDeleteConfirmed = () => {
    if (!deleteConfirm) return;
    // Check if table has future active reservations
    const todayStr = toDateStr(new Date());
    const futureRes = reservations.filter((r) =>
      r.date >= todayStr && !["cancelled", "completed", "noshow"].includes(r.status) &&
      (r.tableIds || [r.tableId]).includes(deleteConfirm.id)
    );
    if (futureRes.length > 0) {
      showToast(`Masa are ${futureRes.length} rezervări active! Mută rezervările mai întâi.`, "error");
      setDeleteConfirm(null);
      return;
    }
    const zoneKey = deleteConfirm.zone === "interior" ? "interior" : "terrace";
    updateTables({ ...tables, [zoneKey]: (tables[zoneKey] || []).filter((t) => t && t.id !== deleteConfirm.id) });
    setDeleteConfirm(null);
    showToast("Masa ștearsă!");
  };

  // Drag & drop: move table to target slot
  const handleDrop = (targetSlotIdx, zone) => {
    if (!dragId) return;
    const zoneKey = zone === "interior" ? "interior" : "terrace";
    const arr = (tables[zoneKey] || []).filter(Boolean);
    const slotMap = getSlotMap(zone);

    const targetOccupant = slotMap[targetSlotIdx];
    const srcTable = arr.find((t) => t.id === dragId);
    if (!srcTable) { setDragId(null); return; }

    const srcSlot = srcTable.slotIndex;
    if (srcSlot === targetSlotIdx) { setDragId(null); return; }

    let updated;
    if (targetOccupant) {
      // Swap: both tables exchange slotIndex
      updated = arr.map((t) => {
        if (t.id === dragId) return { ...t, slotIndex: targetSlotIdx };
        if (t.id === targetOccupant.id) return { ...t, slotIndex: srcSlot };
        return t;
      });
    } else {
      // Move to empty slot
      updated = arr.map((t) => t.id === dragId ? { ...t, slotIndex: targetSlotIdx } : t);
    }

    updateTables({ ...tables, [zoneKey]: updated });
    setDragId(null);
  };

  const renderZoneMap = (zone, label) => {
    const zoneKey = zone === "interior" ? "interior" : "terrace";
    const zoneTables = (tables[zoneKey] || []).filter(Boolean);
    const gc = gridConfig[zone];
    const totalSlots = gc.rows * gc.cols;
    const slotMap = getSlotMap(zone);
    const isMoving = moveModeZone === zone;
    const isEditingLayout = layoutEditZone === zone;

    return (
      <div className="mb-6">
        {/* Zone Header */}
        <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <h4 className="font-bold text-sm" style={{ color: "var(--olive)" }}>
              {zone === "interior" ? "🏠" : "☀️"} {label}
            </h4>
            <span className="text-[10px] px-2 py-0.5 rounded-full" style={{ backgroundColor: "var(--cream)", color: "var(--warm-gray)" }}>
              {zoneTables.filter((t) => t.active).length} mese · {zoneTables.filter((t) => t.active).reduce((s, t) => s + t.seats, 0)} locuri · {gc.rows}×{gc.cols}
            </span>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            {zone === "terrace" && (
              <button
                onClick={() => { const ts = tables.terraceSuspension || {}; setTerraceConfig({ closed: ts.closed || false, closures: ts.closures || [] }); setShowTerraceModal(true); }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-semibold transition-all"
                style={{
                  backgroundColor: !terraceActive ? "var(--error)" : "#E8F0D8",
                  color: !terraceActive ? "white" : "var(--olive)",
                  border: !terraceActive ? "2px solid var(--error)" : "2px solid var(--olive-light)",
                  fontFamily: "var(--font-body)",
                }}
              >
                {!terraceActive ? <><AlertCircle size={14} /> Terasă Închisă — Modifică</> : <><Sun size={14} /> Deschisă / Închide</>}
              </button>
            )}
            <Btn size="sm" variant={isEditingLayout ? "primary" : "ghost"}
              onClick={() => setLayoutEditZone(isEditingLayout ? null : zone)}>
              <Grid3X3 size={12} /> Editează Layout
            </Btn>
            <Btn size="sm" variant={isMoving ? "primary" : "ghost"}
              onClick={() => setMoveModeZone(isMoving ? null : zone)}>
              {isMoving ? <Check size={12} /> : <ArrowRight size={12} />}
              {isMoving ? " Gata" : " Mută Mese"}
            </Btn>
            <Btn size="sm" variant="primary"
              onClick={() => { setEditingTable({ id: "", name: "", seats: 2, shape: "round", active: true, combinable: false }); setEditZone(zone); }}>
              <Plus size={12} /> Adaugă Masă
            </Btn>
          </div>
        </div>

        {/* Layout Editor */}
        {isEditingLayout && (() => {
          // Calculate min rows/cols: can't shrink below any table's position
          const positions = zoneTables.filter((t) => t.slotIndex != null).map((t) => ({
            row: Math.floor(t.slotIndex / gc.cols),
            col: t.slotIndex % gc.cols,
          }));
          const maxUsedRow = positions.length > 0 ? Math.max(...positions.map((p) => p.row)) : 0;
          const maxUsedCol = positions.length > 0 ? Math.max(...positions.map((p) => p.col)) : 0;
          const minRows = maxUsedRow + 1;
          const minCols = maxUsedCol + 1;
          const canShrinkRows = gc.rows > minRows;
          const canShrinkCols = gc.cols > minCols;
          const canGrowRows = gc.rows < 10;
          const canGrowCols = gc.cols < 10;

          return (
            <div className="mb-3 p-3 rounded-xl flex items-center gap-4 flex-wrap anim-scale-in" style={{ backgroundColor: "var(--white)", border: "1px solid var(--cream-dark)" }}>
              <span className="text-xs font-medium" style={{ color: "var(--charcoal)" }}>Grid:</span>
              <div className="flex items-center gap-2">
                <span className="text-xs" style={{ color: "var(--warm-gray)" }}>Rânduri</span>
                <button onClick={() => canShrinkRows && saveGrid(zone, gc.rows - 1, gc.cols)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold transition"
                  style={{ backgroundColor: canShrinkRows ? "var(--cream)" : "#eee", color: canShrinkRows ? "var(--olive)" : "#ccc", cursor: canShrinkRows ? "pointer" : "not-allowed" }}>−</button>
                <span className="text-sm font-bold w-6 text-center" style={{ color: "var(--olive)" }}>{gc.rows}</span>
                <button onClick={() => canGrowRows && saveGrid(zone, gc.rows + 1, gc.cols)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold transition"
                  style={{ backgroundColor: canGrowRows ? "var(--cream)" : "#eee", color: canGrowRows ? "var(--olive)" : "#ccc", cursor: canGrowRows ? "pointer" : "not-allowed" }}>+</button>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs" style={{ color: "var(--warm-gray)" }}>Coloane</span>
                <button onClick={() => canShrinkCols && saveGrid(zone, gc.rows, gc.cols - 1)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold transition"
                  style={{ backgroundColor: canShrinkCols ? "var(--cream)" : "#eee", color: canShrinkCols ? "var(--olive)" : "#ccc", cursor: canShrinkCols ? "pointer" : "not-allowed" }}>−</button>
                <span className="text-sm font-bold w-6 text-center" style={{ color: "var(--olive)" }}>{gc.cols}</span>
                <button onClick={() => canGrowCols && saveGrid(zone, gc.rows, gc.cols + 1)}
                  className="w-7 h-7 rounded-lg flex items-center justify-center text-sm font-bold transition"
                  style={{ backgroundColor: canGrowCols ? "var(--cream)" : "#eee", color: canGrowCols ? "var(--olive)" : "#ccc", cursor: canGrowCols ? "pointer" : "not-allowed" }}>+</button>
              </div>
              <Btn size="sm" variant="ghost" onClick={() => setLayoutEditZone(null)}>Închide</Btn>
            </div>
          );
        })()}

        {isMoving && (
          <div className="mb-2 p-2 rounded-lg text-[11px] flex items-center gap-1.5" style={{ backgroundColor: "#E8F0D8", color: "var(--olive)" }}>
            <ArrowRight size={12} /> Trage mesele pe orice slot liber sau peste altă masă pentru swap.
          </div>
        )}

        {zone === "terrace" && !terraceActive && (
          <div className="p-2 rounded-lg mb-2 text-[11px] flex items-center gap-1.5" style={{ backgroundColor: "#FDE8E0", color: "var(--error)" }}>
            <AlertCircle size={12} />
            {tables.terraceSuspension?.closed ? "Terasa este închisă complet." :
              (() => {
                const cls = (tables.terraceSuspension?.closures || []);
                const todayStr = toDateStr(new Date());
                const active = cls.find((c) => c.type === "day" ? c.date === todayStr : (c.startDate <= todayStr && c.endDate >= todayStr));
                return active ? (active.label ? `Terasă închisă: ${active.label}` : `Terasă închisă ${active.type === "day" ? formatDateShort(active.date) : `${formatDateShort(active.startDate)} → ${formatDateShort(active.endDate)}`}`) : "Terasa este închisă.";
              })()
            }
          </div>
        )}

        {/* Floor Plan Grid */}
        <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: zone === "interior" ? "#E8E4DA" : "#DDE8D0", border: "2px solid var(--cream-dark)" }}>
          <div className="px-3 py-1.5" style={{ backgroundColor: zone === "interior" ? "#DBD6CA" : "#D0DFC4" }}>
            <span className="text-[9px] font-semibold uppercase tracking-widest" style={{ color: "var(--warm-gray)" }}>
              {label} — {gc.rows}×{gc.cols}
            </span>
          </div>

          <div className="p-3" style={{ display: "grid", gridTemplateColumns: `repeat(${gc.cols}, 1fr)`, gap: 8 }}>
            {Array.from({ length: totalSlots }).map((_, slotIdx) => {
              const t = slotMap[slotIdx];

              // Check combinable links to right and bottom neighbors
              const rightIdx = slotIdx + 1;
              const rightInRow = (slotIdx % gc.cols) < gc.cols - 1;
              const rightLink = rightInRow && t?.combinable && slotMap[rightIdx]?.combinable;
              const bottomIdx = slotIdx + gc.cols;
              const bottomLink = bottomIdx < totalSlots && t?.combinable && slotMap[bottomIdx]?.combinable;

              if (!t) {
                // Empty slot
                return (
                  <div key={`empty-${slotIdx}`}
                    className="rounded-xl flex items-center justify-center transition-all"
                    style={{
                      minHeight: 80,
                      backgroundColor: isMoving && dragId ? "rgba(74,93,35,0.06)" : "rgba(0,0,0,0.02)",
                      border: isMoving && dragId ? "2px dashed var(--olive-light)" : "2px dashed rgba(0,0,0,0.06)",
                    }}
                    onDragOver={isMoving ? (e) => e.preventDefault() : undefined}
                    onDrop={isMoving ? () => handleDrop(slotIdx, zone) : undefined}
                  >
                    <span className="text-[10px]" style={{ color: isMoving && dragId ? "var(--olive-light)" : "rgba(0,0,0,0.1)" }}>
                      {isMoving && dragId ? "plasează aici" : ""}
                    </span>
                  </div>
                );
              }

              return (
                <div key={t.id} className="relative"
                  draggable={isMoving}
                  onDragStart={isMoving ? (e) => { e.dataTransfer.effectAllowed = "move"; setDragId(t.id); } : undefined}
                  onDragOver={isMoving ? (e) => e.preventDefault() : undefined}
                  onDrop={isMoving ? () => handleDrop(slotIdx, zone) : undefined}
                >
                  {rightLink && (
                    <div className="absolute top-1/2 -right-1.5 flex items-center" style={{ transform: "translateY(-50%)", width: 11 }}>
                      <div style={{ width: "100%", height: 3, backgroundColor: "var(--olive)", borderRadius: 2, boxShadow: "0 0 4px rgba(74,93,35,0.3)" }} />
                    </div>
                  )}
                  {bottomLink && (
                    <div className="absolute left-1/2 -bottom-1.5 flex justify-center" style={{ transform: "translateX(-50%)", height: 11 }}>
                      <div style={{ height: "100%", width: 3, backgroundColor: "var(--olive)", borderRadius: 2, boxShadow: "0 0 4px rgba(74,93,35,0.3)" }} />
                    </div>
                  )}

                  <div className="rounded-xl p-2 flex flex-col items-center justify-center transition-all relative group"
                    style={{
                      minHeight: 80,
                      backgroundColor: t.active ? "var(--white)" : "#eee",
                      border: t.combinable ? "2px solid var(--olive-light)" : "2px solid var(--cream-dark)",
                      opacity: t.active ? 1 : 0.4,
                      cursor: isMoving ? "grab" : "pointer",
                      boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                    }}
                    onClick={() => { if (!isMoving) { setEditingTable(t); setEditZone(zone); } }}
                  >
                    <TableIcon shape={t.shape || "square"} seats={t.seats} size={36} active={t.active} combinable={t.combinable} />
                    <p className="font-bold text-sm mt-1 leading-tight text-center" style={{ color: "var(--olive)", fontFamily: "var(--font-display)" }}>{t.name}</p>
                    <p className="text-xs font-medium" style={{ color: "var(--warm-gray)" }}>{t.seats} locuri</p>
                    {t.combinable && <span className="text-[8px]" style={{ color: "var(--olive-light)" }}>⟷</span>}

                    {!isMoving && (
                      <button onClick={(e) => { e.stopPropagation(); setDeleteConfirm({ id: t.id, zone, name: t.name }); }}
                        className="absolute top-1 right-1 w-5 h-5 rounded-full items-center justify-center shadow-sm hidden group-hover:flex"
                        style={{ backgroundColor: "#FDE8E0", color: "var(--error)", display: undefined }}>
                        <Trash2 size={10} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div>
      {renderZoneMap("interior", "Interior")}
      {/* Terrace: show full map only when not fully closed */}
      {tables.terraceSuspension?.closed ? (
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <h4 className="font-bold text-sm" style={{ color: "var(--olive)" }}>☀️ Terasă</h4>
              <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: "#FDE8E0", color: "var(--error)" }}>Închisă complet</span>
            </div>
            <button onClick={() => { const ts = tables.terraceSuspension || {}; setTerraceConfig({ closed: ts.closed || false, closures: ts.closures || [] }); setShowTerraceModal(true); }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-2xl text-xs font-semibold transition-all"
              style={{ backgroundColor: "var(--error)", color: "white", border: "2px solid var(--error)" }}>
              <AlertCircle size={14} /> Terasă Închisă — Modifică
            </button>
          </div>
          <div className="p-6 rounded-2xl text-center" style={{ backgroundColor: "var(--cream)", border: "2px dashed var(--cream-dark)" }}>
            <p className="text-sm" style={{ color: "var(--warm-gray)" }}>Harta terasei este ascunsă cât timp terasa este închisă complet.</p>
          </div>
        </div>
      ) : renderZoneMap("terrace", "Terasă")}

      {/* Delete Confirmation */}
      <Modal isOpen={!!deleteConfirm} onClose={() => setDeleteConfirm(null)} title="Confirmare Ștergere">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3" style={{ backgroundColor: "#FDE8E0" }}>
            <Trash2 size={20} style={{ color: "var(--error)" }} />
          </div>
          <p className="text-sm mb-1">Ești sigur că vrei să ștergi</p>
          <p className="text-lg font-bold mb-4" style={{ color: "var(--olive)", fontFamily: "var(--font-display)" }}>{deleteConfirm?.name}?</p>
          <p className="text-xs mb-5" style={{ color: "var(--warm-gray)" }}>Acțiunea este permanentă.</p>
          <div className="flex justify-center gap-3">
            <Btn variant="ghost" onClick={() => setDeleteConfirm(null)}>Anulează</Btn>
            <Btn variant="danger" onClick={handleDeleteConfirmed}><Trash2 size={14} /> Șterge</Btn>
          </div>
        </div>
      </Modal>

      {/* Terrace Config */}
      <Modal isOpen={showTerraceModal} onClose={() => setShowTerraceModal(false)} title="Status Terasă" wide>
        <div>
          {/* Master toggle */}
          <div className="flex items-center justify-between p-3 rounded-xl mb-4" style={{
            backgroundColor: terraceConfig.closed ? "#FDE8E0" : "#E8F0D8",
            border: terraceConfig.closed ? "2px solid var(--error)" : "2px solid var(--olive-light)"
          }}>
            <div className="flex items-center gap-2">
              <span className="text-lg">{terraceConfig.closed ? "🔒" : "☀️"}</span>
              <div>
                <p className="font-medium text-sm" style={{ color: terraceConfig.closed ? "var(--error)" : "var(--olive)" }}>
                  {terraceConfig.closed ? "Terasă Închisă Complet" : "Terasă Deschisă"}
                </p>
                <p className="text-[11px]" style={{ color: "var(--warm-gray)" }}>
                  {terraceConfig.closed ? "Nicio rezervare pe terasă până la redeschidere" : "Acceptă rezervări (cu excepția perioadelor de mai jos)"}
                </p>
              </div>
            </div>
            <Toggle checked={!terraceConfig.closed} onChange={(v) => setTerraceConfig({ ...terraceConfig, closed: !v })} />
          </div>

          {/* Closures list */}
          {!terraceConfig.closed && (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-sm" style={{ color: "var(--charcoal)" }}>Perioade de închidere</h4>
                <div className="flex gap-1.5">
                  <Btn size="sm" variant="secondary" onClick={() => addClosure("day")}>
                    <Calendar size={12} /> Închide o zi
                  </Btn>
                  <Btn size="sm" variant="secondary" onClick={() => addClosure("period")}>
                    <Calendar size={12} /> Închide o perioadă
                  </Btn>
                </div>
              </div>

              {terraceConfig.closures.length === 0 ? (
                <div className="text-center py-6 rounded-xl" style={{ backgroundColor: "var(--cream)" }}>
                  <Sun size={24} className="mx-auto mb-2" style={{ color: "var(--olive-light)" }} />
                  <p className="text-xs" style={{ color: "var(--warm-gray)" }}>Nicio perioadă de închidere. Terasa e deschisă mereu.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {terraceConfig.closures.sort((a, b) => (a.date || a.startDate || "").localeCompare(b.date || b.startDate || "")).map((c) => (
                    <div key={c.id} className="flex items-center gap-2 p-2.5 rounded-xl" style={{ backgroundColor: "var(--cream)", border: "1px solid var(--cream-dark)" }}>
                      <span className="text-sm">{c.type === "day" ? "📅" : "📆"}</span>
                      <div className="flex-1 min-w-0">
                        {c.type === "day" ? (
                          <div className="flex items-center gap-2">
                            <input type="date" value={c.date || ""} onChange={(e) => updateClosure(c.id, { date: e.target.value })}
                              className="px-2 py-1 rounded-lg border text-xs" style={{ borderColor: "var(--cream-dark)", backgroundColor: "var(--white)" }} />
                            <input type="text" value={c.label || ""} onChange={(e) => updateClosure(c.id, { label: e.target.value })}
                              placeholder="Motiv (opțional)" className="flex-1 px-2 py-1 rounded-lg border text-xs" style={{ borderColor: "var(--cream-dark)", backgroundColor: "var(--white)" }} />
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <input type="date" value={c.startDate || ""} onChange={(e) => updateClosure(c.id, { startDate: e.target.value })}
                              className="px-2 py-1 rounded-lg border text-xs" style={{ borderColor: "var(--cream-dark)", backgroundColor: "var(--white)" }} />
                            <span className="text-xs" style={{ color: "var(--warm-gray)" }}>→</span>
                            <input type="date" value={c.endDate || ""} onChange={(e) => updateClosure(c.id, { endDate: e.target.value })}
                              className="px-2 py-1 rounded-lg border text-xs" style={{ borderColor: "var(--cream-dark)", backgroundColor: "var(--white)" }} />
                            <input type="text" value={c.label || ""} onChange={(e) => updateClosure(c.id, { label: e.target.value })}
                              placeholder="Motiv" className="flex-1 px-2 py-1 rounded-lg border text-xs" style={{ borderColor: "var(--cream-dark)", backgroundColor: "var(--white)" }} />
                          </div>
                        )}
                      </div>
                      <button onClick={() => removeClosure(c.id)} className="p-1.5 rounded-lg hover:bg-red-50 flex-shrink-0" style={{ color: "var(--error)" }}>
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end gap-2 mt-5">
            <Btn variant="ghost" onClick={() => setShowTerraceModal(false)}>Anulează</Btn>
            <Btn onClick={handleSaveTerraceConfig}><Save size={13} /> Salvează</Btn>
          </div>
        </div>
      </Modal>

      {/* Edit / Add Table */}
      <Modal isOpen={!!editingTable} onClose={() => setEditingTable(null)} title={editingTable?.id ? "Editează Masa" : "Masă Nouă"}>
        {editingTable && (
          <div>
            <Input label="Nume/Număr" value={editingTable.name} onChange={(e) => setEditingTable({ ...editingTable, name: e.target.value })} placeholder="ex: Masa T1" />
            <Input label="Locuri" type="number" value={editingTable.seats} onChange={(e) => setEditingTable({ ...editingTable, seats: parseInt(e.target.value) || 2 })} />
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2" style={{ color: "var(--charcoal)" }}>Formă</label>
              <div className="flex gap-3">
                {[{ id: "round", label: "Rotundă" }, { id: "square", label: "Pătrată" }, { id: "rect", label: "Dreptunghiulară" }].map((sh) => (
                  <button key={sh.id} onClick={() => setEditingTable({ ...editingTable, shape: sh.id })}
                    className="flex flex-col items-center gap-1 p-2 rounded-xl transition"
                    style={{ backgroundColor: editingTable.shape === sh.id ? "var(--cream)" : "transparent", border: editingTable.shape === sh.id ? "2px solid var(--olive)" : "2px solid var(--cream-dark)" }}>
                    <TableIcon shape={sh.id} seats={editingTable.seats} size={44} active selected={editingTable.shape === sh.id} combinable={editingTable.combinable} />
                    <span className="text-[10px]">{sh.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2 mb-4">
              <Toggle checked={editingTable.active} onChange={(v) => setEditingTable({ ...editingTable, active: v })} label="Activă" />
              <Toggle checked={editingTable.combinable} onChange={(v) => setEditingTable({ ...editingTable, combinable: v })} label="Combinabilă (poate fi unită cu mese vecine)" />
            </div>
            <div className="flex justify-center p-3 rounded-xl mb-4" style={{ backgroundColor: "var(--cream)" }}>
              <TableIcon shape={editingTable.shape} seats={editingTable.seats} size={72} active={editingTable.active} combinable={editingTable.combinable} />
            </div>
            <div className="flex justify-end gap-2">
              <Btn variant="ghost" onClick={() => setEditingTable(null)}>Anulează</Btn>
              <Btn onClick={() => handleSaveTable(editingTable, editZone)}><Save size={14} /> Salvează</Btn>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

// ============================================================
function ResPanel({ page, setPage, tables, updateTables, reservations, updateReservations, hours, updateHours, settings, updateSettings, clientOverrides, updateClientOverrides, showToast, onLogout }) {
  const resPages = [
    { id: "res-dashboard", label: "Dashboard", icon: BarChart3 },
    { id: "res-list", label: "Rezervări", icon: Layers },
    { id: "res-analytics", label: "Prognoză", icon: BarChart3 },
    { id: "res-clients", label: "Clienți", icon: Users },
    { id: "res-tables", label: "Mese", icon: Grid3X3 },
    { id: "res-hours", label: "Program", icon: Clock },
  ];

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const affectedCount = reservations.filter((r) => r.programAffected && !["cancelled", "completed", "noshow"].includes(r.status)).length;

  return (
    <div className="min-h-screen-safe flex" style={{ backgroundColor: "var(--cream)" }}>
      {/* Sidebar backdrop on mobile */}
      {sidebarOpen && <div className="fixed inset-0 bg-black/30 z-30 sm:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Collapsible Sidebar */}
      <aside className={`fixed top-0 left-0 h-full flex-shrink-0 z-40 transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
        style={{ backgroundColor: "var(--white)", borderRight: "1px solid var(--cream-dark)", width: 224, overflow: "hidden" }}>
        <div className="w-56">
          <div className="p-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black" style={{ fontFamily: "var(--font-display)", color: "var(--olive)" }}>JASU</h2>
              <p className="text-xs" style={{ color: "var(--warm-gray)" }}>Reservations</p>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="p-1.5 rounded-lg hover:bg-gray-100" style={{ color: "var(--warm-gray)" }}>
              <ChevronLeft size={16} />
            </button>
          </div>
          <nav className="px-2 py-1">
            {resPages.map((p) => {
              const hasAlert = p.id === "res-list" && affectedCount > 0;
              return (
                <button key={p.id} onClick={() => { setPage(p.id); setSidebarOpen(false); }}
                  className="flex items-center gap-2.5 w-full px-3 py-2 rounded-xl text-sm font-medium mb-0.5 transition relative"
                  style={{ backgroundColor: page === p.id ? "var(--cream)" : "transparent", color: page === p.id ? "var(--olive)" : "var(--charcoal)" }}>
                  <p.icon size={16} />
                  {p.label}
                  {hasAlert && (
                    <span className="led-blink ml-auto flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: "var(--error)" }} />
                      <span className="text-[10px] font-bold" style={{ color: "var(--error)" }}>{affectedCount}</span>
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
          <div className="absolute bottom-0 left-0 w-56 p-3 border-t" style={{ borderColor: "var(--cream-dark)" }}>
            <button onClick={() => setPage("home")} className="flex items-center gap-2 w-full px-3 py-1.5 rounded-xl text-xs mb-1 transition hover:bg-gray-50" style={{ color: "var(--warm-gray)" }}>
              <Eye size={14} /> Vezi Site-ul
            </button>
            <button onClick={onLogout} className="flex items-center gap-2 w-full px-3 py-1.5 rounded-xl text-xs transition hover:bg-red-50" style={{ color: "var(--error)" }}>
              <LogOut size={14} /> Deconectare
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-h-screen-safe w-full">
        <header className="ios-sticky top-0 z-20 flex items-center gap-3 px-3 sm:px-4 h-12" style={{ backgroundColor: "var(--cream)", borderBottom: "1px solid var(--cream-dark)" }}>
          <button className="p-1.5 rounded-lg hover:bg-gray-100" style={{ color: "var(--olive)" }} onClick={() => setSidebarOpen(!sidebarOpen)}>
            {sidebarOpen ? <ChevronLeft size={18} /> : <Menu size={18} />}
          </button>
          <h1 className="font-bold text-sm" style={{ fontFamily: "var(--font-display)", color: "var(--olive)" }}>
            {resPages.find((p) => p.id === page)?.label || "Dashboard"}
          </h1>
        </header>

        <div className="p-3 sm:p-5 max-w-5xl mx-auto">
          {page === "res-dashboard" && <ResDashboard reservations={reservations} updateReservations={updateReservations} tables={tables} hours={hours} settings={settings} showToast={showToast} setPage={setPage} />}
          {page === "res-list" && <ResList reservations={reservations} updateReservations={updateReservations} tables={tables} hours={hours} settings={settings} showToast={showToast} />}
          {page === "res-analytics" && <ResAnalytics reservations={reservations} tables={tables} hours={hours} settings={settings} />}
          {page === "res-clients" && <ResClients reservations={reservations} clientOverrides={clientOverrides} updateClientOverrides={updateClientOverrides} showToast={showToast} />}
          {page === "res-tables" && <TablesManager tables={tables} updateTables={updateTables} reservations={reservations} showToast={showToast} />}
          {page === "res-hours" && <ResHoursManager hours={hours} updateHours={updateHours} reservations={reservations} updateReservations={updateReservations} showToast={showToast} />}
        </div>
      </main>
    </div>
  );
}

// ============================================================
// RES DASHBOARD — Calendar + Day View + Inline Add
// ============================================================
function ResDashboard({ reservations, updateReservations, tables, hours, settings, showToast, setPage }) {
  const [viewDate, setViewDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(toDateStr(new Date()));
  const [showAddForm, setShowAddForm] = useState(false);
  const [showWalkin, setShowWalkin] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);

  const today = toDateStr(new Date());
  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();

  // Auto-process: runs on mount and periodically
  useEffect(() => {
    const process = () => {
      let changed = false;
      const updated = reservations.map((r) => {
        // End of day: past dates — arrived → completed, pending/confirmed → flag for resolution
        if (r.date < today) {
          if (r.status === "arrived") { changed = true; return { ...r, status: "completed" }; }
          if (r.status === "pending" || r.status === "confirmed") { 
            if (!r.unresolvedPastDay) { changed = true; return { ...r, unresolvedPastDay: true }; }
          }
        }
        // Auto no-show: 45 min after reservation time on today
        if (r.date === today && (r.status === "pending" || r.status === "confirmed")) {
          const resMin = timeToMin(r.time);
          if (nowMin >= resMin + 45) { changed = true; return { ...r, status: "noshow" }; }
        }
        return r;
      });
      if (changed) updateReservations(updated);
    };
    process();
    const interval = setInterval(process, 60000); // check every minute
    return () => clearInterval(interval);
  }, [reservations, today, nowMin]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startPad = (firstDay.getDay() + 6) % 7;
  const calDays = [];
  for (let i = -startPad; i < lastDay.getDate(); i++) {
    calDays.push(new Date(year, month, i + 1));
  }

  const totalSeatsInt = (tables.interior || []).filter(Boolean).filter((t) => t.active).reduce((s, t) => s + t.seats, 0);
  const terraceActiveForDate = isTerraceActive(tables, selectedDate);
  const totalSeatsTer = !terraceActiveForDate ? 0 : (tables.terrace || []).filter(Boolean).filter((t) => t.active).reduce((s, t) => s + t.seats, 0);
  const totalSeats = totalSeatsInt + totalSeatsTer;

  // All day reservations split
  const dayResAll = reservations.filter((r) => r.date === selectedDate);
  const dayResActive = dayResAll.filter((r) => !["cancelled", "completed", "noshow"].includes(r.status)).sort((a, b) => a.time.localeCompare(b.time));
  const dayResFinished = dayResAll.filter((r) => r.status === "completed").sort((a, b) => a.time.localeCompare(b.time));
  const dayResNoShow = dayResAll.filter((r) => r.status === "noshow").sort((a, b) => a.time.localeCompare(b.time));
  const dayResCancelled = dayResAll.filter((r) => r.status === "cancelled").sort((a, b) => a.time.localeCompare(b.time));
  const dayResForStats = dayResAll.filter((r) => !["cancelled", "noshow"].includes(r.status));
  const dayPeople = dayResForStats.reduce((s, r) => s + r.partySize, 0);

  // Daily occupancy: people / (seats × possible rotations in the day)
  const dayOccupancy = getDailyOccupancy(reservations, selectedDate, hours, totalSeats, settings, tables);
  const dailyCapacity = getDailyCapacity(hours, selectedDate, totalSeats, settings, tables);

  const getDayStats = (dateStr) => {
    const dr = reservations.filter((r) => r.date === dateStr && !["cancelled","noshow"].includes(r.status));
    return { count: dr.length, people: dr.reduce((s, r) => s + r.partySize, 0) };
  };

  // Time slots for header
  const selectedDayHours = resolveHoursForDate(hours, selectedDate);
  const normalizedDayHours = normalizeDay(selectedDayHours);
  const isSelectedClosed = normalizedDayHours.closed || !normalizedDayHours.slots?.length;
  const allActiveTables = useMemo(() => {
    return [
      ...(tables.interior || []).filter(Boolean).filter((t) => t.active),
      ...(!isTerraceActive(tables, selectedDate) ? [] : (tables.terrace || []).filter(Boolean).filter((t) => t.active)),
    ];
  }, [tables, selectedDate]);
  const totalTableCount = allActiveTables.length;

  const timeSlots = useMemo(() => {
    if (isSelectedClosed) return [];
    const dayRes = reservations.filter((r) => r.date === selectedDate && !["cancelled", "noshow"].includes(r.status));
    const slots = [];
    for (const period of normalizedDayHours.slots) {
      const openMin = timeToMin(period.open);
      const closeMin = timeToMin(period.close);
      for (let m = openMin; m < closeMin; m += 60) {
        const label = minToTime(m);
        const isPastDate = selectedDate < today;
        const nowMin = selectedDate === today ? (new Date().getHours() * 60 + new Date().getMinutes()) : (isPastDate ? 0 : 99999);
        const activeRes = dayRes.filter((r) => {
          if (r.status === "cancelled" || r.status === "noshow") return false;
          // Past dates: show completed as occupied (they were there)
          // Today: completed counts in past hours only
          // Future: completed doesn't count (shouldn't exist anyway)
          if (r.status === "completed") {
            if (isPastDate) { /* keep - they were there */ }
            else if (m >= nowMin) return false;
          }
          const rStart = timeToMin(r.time);
          const rEnd = getReservationEndMin(rStart, r.duration || settings.reservationDuration || 90);
          return m < rEnd && (m + 60) > rStart;
        });

        // Calculate seats blocked by TABLE CAPACITY, not party size
        // Each reservation blocks the seats of its assigned table(s)
        const occupiedTableIds = new Set();
        activeRes.forEach((r) => {
          (r.tableIds || [r.tableId]).forEach((id) => occupiedTableIds.add(id));
        });
        const seatsBlocked = allActiveTables.filter((t) => occupiedTableIds.has(t.id)).reduce((s, t) => s + t.seats, 0);
        const tablesOccupied = occupiedTableIds.size;
        const people = activeRes.reduce((s, r) => s + r.partySize, 0);
        const hourOcc = totalSeats > 0 ? Math.min((seatsBlocked / totalSeats) * 100, 100) : 0;

        slots.push({ label, count: activeRes.length, seatsBlocked, tablesOccupied, people, hourOcc });
      }
    }
    return slots;
  }, [normalizedDayHours, reservations, selectedDate, isSelectedClosed, totalSeats, settings, allActiveTables]);

  const requestStatusChange = (id, newStatus) => {
    const labels = { 
      pending: "pune în așteptare", 
      confirmed: "confirma", 
      arrived: "marca ca Au Ajuns", 
      completed: "marca drept rezervare consumată",
      noshow: "marca ca No Show",
      cancelled: "anula" 
    };
    setConfirmAction({ id, action: newStatus, label: labels[newStatus] || newStatus });
  };

  // Direct change without confirmation — for recovery buttons
  const directStatusChange = (id, newStatus) => {
    updateReservations(reservations.map((r) => (r.id === id ? { ...r, status: newStatus } : r)));
    showToast("Status actualizat!");
  };

  const executeStatusChange = () => {
    if (!confirmAction) return;
    updateReservations(reservations.map((r) => (r.id === confirmAction.id ? { ...r, status: confirmAction.action } : r)));
    showToast(confirmAction.action === "cancelled" ? "Rezervare anulată!" : "Status actualizat!");
    setConfirmAction(null);
  };

  const handleAddReservation = (reservation) => {
    updateReservations([...reservations, reservation]);
    showToast("Rezervare adăugată!");
    setShowAddForm(false);
  };

  // Edit field modal
  const [editModal, setEditModal] = useState(null); // { resId, field, value }

  const handleEditField = (resId, field) => {
    const res = reservations.find((r) => r.id === resId);
    if (!res) return;
    if (field === "table") setEditModal({ resId, field, tableId: res.tableId, zone: res.zone, date: res.date, time: res.time, partySize: res.partySize });
    else if (field === "time") setEditModal({ resId, field, time: res.time, date: res.date, tableId: res.tableId, partySize: res.partySize });
    else if (field === "details") setEditModal({ resId, field, name: res.name, phone: res.phone, email: res.email, partySize: res.partySize, notes: res.notes, date: res.date, time: res.time, tableId: res.tableId });
  };

  const handleSaveEditField = () => {
    if (!editModal) return;
    const updates = {};
    const todayStr = toDateStr(new Date());

    if (editModal.field === "table") {
      const allT = [...(tables.interior || []), ...(tables.terrace || [])].filter(Boolean);
      const t = allT.find((t) => t.id === editModal.tableId);
      if (t) {
        updates.tableId = t.id;
        updates.tableIds = [t.id];
        updates.tableName = t.name;
        updates.zone = (tables.interior || []).find((x) => x?.id === t.id) ? "interior" : "terrace";
      }
    } else if (editModal.field === "time") {
      const newTime = editModal.time;
      if (!newTime) { showToast("Selectează o oră!", "error"); return; }
      // Block past time on today
      if (editModal.date === todayStr && timeToMin(newTime) < new Date().getHours() * 60 + new Date().getMinutes()) {
        showToast("Nu poți seta o oră deja trecută!", "error"); return;
      }
      if (editModal.date < todayStr) {
        showToast("Nu poți modifica rezervări din trecut!", "error"); return;
      }
      // Block within 60 min of closing
      const dh = normalizeDay(resolveHoursForDate(hours, editModal.date));
      if (dh && dh.slots?.length) {
        const lastClose = Math.max(...dh.slots.map((s) => timeToMin(s.close)));
        if (timeToMin(newTime) > lastClose - 60) {
          showToast("Prea aproape de închidere!", "error"); return;
        }
      }
      // Check table availability at new time
      const slotStart = timeToMin(newTime);
      const slotEnd = getReservationEndMin(slotStart, settings.reservationDuration || 90);
      const dayRes = reservations.filter((r) => r.date === editModal.date && !["cancelled","completed","noshow"].includes(r.status) && r.id !== editModal.resId);
      const conflict = dayRes.some((r) => {
        const ids = r.tableIds || [r.tableId];
        if (!ids.includes(editModal.tableId)) return false;
        const rStart = timeToMin(r.time);
        const rEnd = getReservationEndMin(rStart, r.duration || settings.reservationDuration || 90);
        return slotStart < rEnd && slotEnd > rStart;
      });
      if (conflict) { showToast("Masa e ocupată la ora selectată!", "error"); return; }
      updates.time = newTime;
    } else if (editModal.field === "details") {
      updates.name = editModal.name;
      updates.phone = editModal.phone;
      updates.email = editModal.email;
      updates.notes = editModal.notes;
      // If partySize changed, check if current table is still big enough
      if (editModal.partySize !== undefined) {
        const allT = [...(tables.interior || []), ...(tables.terrace || [])].filter(Boolean);
        const currentTable = allT.find((t) => t.id === editModal.tableId);
        if (currentTable && editModal.partySize > currentTable.seats) {
          showToast(`Masa actuală are doar ${currentTable.seats} locuri. Schimbă masa mai întâi.`, "error"); return;
        }
        updates.partySize = editModal.partySize;
      }
    }
    updateReservations(reservations.map((r) => r.id === editModal.resId ? { ...r, ...updates } : r));
    setEditModal(null);
    showToast("Rezervare actualizată!");
  };

  return (
    <div>
      {/* Confirm Modal */}
      <Modal isOpen={!!confirmAction} onClose={() => setConfirmAction(null)} title="Confirmare">
        <p className="text-sm mb-4" style={{ color: "var(--charcoal)" }}>
          Ești sigur că vrei să <strong>{confirmAction?.label}</strong> această rezervare?
        </p>
        <div className="flex justify-end gap-2">
          <Btn variant="ghost" size="sm" onClick={() => setConfirmAction(null)}>Nu</Btn>
          <Btn size="sm" variant={confirmAction?.action === "cancelled" ? "danger" : "primary"} onClick={executeStatusChange}>
            Da, {confirmAction?.label}
          </Btn>
        </div>
      </Modal>

      {/* Edit Field Modal */}
      <Modal isOpen={!!editModal} onClose={() => setEditModal(null)} title={
        editModal?.field === "table" ? "Schimbă Masa" : editModal?.field === "time" ? "Schimbă Ora" : "Editează Detalii"
      }>
        {editModal?.field === "table" && (() => {
          // Calculate which tables are occupied at this reservation's time slot
          const slotStart = timeToMin(editModal.time);
          const slotEnd = getReservationEndMin(slotStart, settings.reservationDuration || 90);
          const dayRes = reservations.filter((r) => r.date === editModal.date && !["cancelled","noshow","completed"].includes(r.status) && r.id !== editModal.resId);
          const occupiedIds = new Set();
          dayRes.forEach((r) => {
            const rStart = timeToMin(r.time);
            const rEnd = getReservationEndMin(rStart, r.duration || settings.reservationDuration || 90);
            if (slotStart < rEnd && slotEnd > rStart) {
              (r.tableIds || [r.tableId]).forEach((id) => occupiedIds.add(id));
            }
          });

          const allTables = [...(tables.interior || []), ...(tables.terrace || [])].filter(Boolean).filter((t) => t.active);

          return (
            <div>
              <p className="text-sm mb-1" style={{ color: "var(--warm-gray)" }}>Selectează o altă masă pentru {editModal.time}:</p>
              <div className="flex gap-2 mb-3 text-[10px]">
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "var(--olive)" }} /> Selectată</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "var(--white)", border: "1px solid var(--cream-dark)" }} /> Liberă</span>
                <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: "#FDE8E0" }} /> Ocupată</span>
              </div>
              <div className="grid grid-cols-3 gap-2 max-h-64 overflow-y-auto">
                {allTables.map((t) => {
                  const isOccupied = occupiedIds.has(t.id);
                  const isSelected = editModal.tableId === t.id;
                  const tooSmall = t.seats < editModal.partySize;
                  const disabled = isOccupied || tooSmall;

                  return (
                    <button key={t.id} onClick={() => !disabled && setEditModal({ ...editModal, tableId: t.id })}
                      className="p-2 rounded-xl flex flex-col items-center gap-1 transition"
                      style={{
                        backgroundColor: isSelected ? "var(--olive)" : isOccupied ? "#FDE8E0" : tooSmall ? "#f5f5f5" : "var(--white)",
                        color: isSelected ? "white" : isOccupied ? "var(--error)" : tooSmall ? "#ccc" : "var(--charcoal)",
                        border: isSelected ? "2px solid var(--olive-dark)" : isOccupied ? "2px solid var(--error)" : "2px solid var(--cream-dark)",
                        cursor: disabled ? "not-allowed" : "pointer",
                        opacity: disabled && !isOccupied ? 0.4 : 1,
                      }}>
                      <TableIcon shape={t.shape} seats={t.seats} size={28} active={!isOccupied} selected={isSelected} />
                      <span className="text-[10px] font-medium">{t.name}</span>
                      <span className="text-[9px]">{t.seats} loc</span>
                      {isOccupied && <span className="text-[8px] font-semibold" style={{ color: "var(--error)" }}>OCUPATĂ</span>}
                      {tooSmall && !isOccupied && <span className="text-[8px]" style={{ color: "#ccc" }}>prea mică</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}
        {editModal?.field === "time" && (
          <div>
            <Input label="Ora nouă" type="time" value={editModal.time} onChange={(e) => setEditModal({ ...editModal, time: e.target.value })} />
          </div>
        )}
        {editModal?.field === "details" && (
          <div>
            <Input label="Nume" value={editModal.name || ""} onChange={(e) => setEditModal({ ...editModal, name: e.target.value })} />
            <Input label="Telefon" value={editModal.phone || ""} onChange={(e) => setEditModal({ ...editModal, phone: e.target.value })} />
            <Input label="Email" value={editModal.email || ""} onChange={(e) => setEditModal({ ...editModal, email: e.target.value })} />
            <Input label="Persoane" type="number" value={editModal.partySize || 2} onChange={(e) => setEditModal({ ...editModal, partySize: parseInt(e.target.value) || 2 })} />
            <Textarea label="Observații" value={editModal.notes || ""} onChange={(e) => setEditModal({ ...editModal, notes: e.target.value })} />
          </div>
        )}
        {editModal && (
          <div className="flex justify-end gap-2 mt-4">
            <Btn variant="ghost" onClick={() => setEditModal(null)}>Anulează</Btn>
            <Btn onClick={handleSaveEditField}><Save size={13} /> Salvează</Btn>
          </div>
        )}
      </Modal>

      {/* Stats for selected day */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5" >
        {[
          { label: `Rezervări · ${selectedDate === today ? "Azi" : formatDateShort(selectedDate)}`, value: dayResForStats.length, color: "var(--olive)" },
          { label: "Persoane", value: dayPeople, color: "var(--olive-light)" },
          { label: "Pending", value: dayResActive.filter((r) => r.status === "pending").length, color: "#E6A817" },
          { label: `Ocupare ${Math.round(dayOccupancy)}%`, value: `${dayPeople}/${dailyCapacity}`, color: dayOccupancy > 80 ? "var(--error)" : dayOccupancy > 50 ? "#E6A817" : "var(--olive)" },
        ].map((s, i) => (
          <div key={i} className="p-3 rounded-2xl" style={{ backgroundColor: "var(--white)", border: "1px solid var(--cream-dark)" }}>
            <p className="text-xl font-bold" style={{ color: s.color, fontFamily: "var(--font-display)" }}>{s.value}</p>
            <p className="text-xs" style={{ color: "var(--warm-gray)" }}>{s.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5" >
        {/* Calendar */}
        <div className="lg:col-span-2">
          <div className="rounded-2xl p-4" style={{ backgroundColor: "var(--white)", border: "1px solid var(--cream-dark)" }}>
            <div className="flex items-center justify-between mb-3">
              <button onClick={() => setViewDate(new Date(year, month - 1))} className="p-1.5 rounded-lg hover:bg-gray-100"><ChevronLeft size={16} /></button>
              <h3 className="font-bold text-sm" style={{ fontFamily: "var(--font-display)", color: "var(--olive)" }}>
                {viewDate.toLocaleDateString("ro-RO", { month: "long", year: "numeric" })}
              </h3>
              <button onClick={() => setViewDate(new Date(year, month + 1))} className="p-1.5 rounded-lg hover:bg-gray-100"><ChevronRight size={16} /></button>
            </div>

            <div className="grid grid-cols-7 gap-0.5 mb-1">
              {DAYS_SHORT.map((d) => <div key={d} className="text-center text-xs font-medium py-1" style={{ color: "var(--warm-gray)" }}>{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-0.5">
              {calDays.map((d, i) => {
                const ds = toDateStr(d);
                const stats = getDayStats(ds);
                const isToday = ds === today;
                const isSelected = ds === selectedDate;
                const isCurrentMonth = d.getMonth() === month;
                const occ = getDailyOccupancy(reservations, ds, hours, totalSeats, settings, tables);
                const dayH = resolveHoursForDate(hours, ds);
                const isClosed = dayH?.closed;
                const dayAffected = reservations.some((r) => r.date === ds && r.programAffected && !["cancelled", "completed", "noshow"].includes(r.status));
                const isPast = ds < today;
                const hasUnresolved = isPast && reservations.some((r) => r.date === ds && (r.unresolvedPastDay || (["arrived", "pending", "confirmed"].includes(r.status))));
                const hasIssue = dayAffected || hasUnresolved;

                return (
                  <button key={i} onClick={() => { setSelectedDate(ds); setShowAddForm(false); }}
                    className="rounded-lg flex flex-col items-center py-1 transition relative"
                    style={{
                      backgroundColor: isSelected && isToday ? "#3A4D13" : isSelected ? "var(--olive)" : isToday ? "var(--olive)" : "transparent",
                      color: isSelected || isToday ? "white" : !isCurrentMonth ? "var(--cream-dark)" : isClosed ? "var(--warm-gray)" : "var(--charcoal)",
                      minHeight: 48,
                      border: hasIssue ? "2px solid var(--error)" : isToday && !isSelected ? "2px solid var(--olive-dark)" : "2px solid transparent",
                      boxShadow: isToday ? "0 2px 8px rgba(74,93,35,0.3)" : "none",
                    }}>
                    {hasIssue && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full led-blink" style={{ backgroundColor: "var(--error)" }} />}
                    {isToday && !isSelected && <span className="absolute -top-2.5 text-[7px] font-bold uppercase tracking-wider" style={{ color: "var(--olive-dark)" }}>Azi</span>}
                    <span className={`text-xs ${isToday ? "font-black" : "font-medium"}`}>{d.getDate()}</span>
                    {isCurrentMonth && !isClosed && (
                      <div className="w-full px-1 mt-0.5">
                        <div className="w-full h-1 rounded-full overflow-hidden" style={{ backgroundColor: isSelected ? "rgba(255,255,255,0.3)" : "var(--cream)" }}>
                          <div className="h-full rounded-full" style={{
                            width: `${occ}%`,
                            backgroundColor: isSelected ? "white" : occ > 80 ? "var(--error)" : occ > 50 ? "#E6A817" : "var(--olive-light)"
                          }} />
                        </div>
                        {stats.count > 0 && (
                          <p className="text-[8px] text-center mt-0.5" style={{ color: isSelected ? "rgba(255,255,255,0.7)" : "var(--warm-gray)" }}>
                            {stats.count}r·{stats.people}p
                          </p>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Day Detail */}
        <div className="lg:col-span-3">
          <div className="rounded-2xl p-4" style={{
            backgroundColor: selectedDate === today ? "#FAFFF0" : "var(--white)",
            border: selectedDate === today ? "2px solid var(--olive)" : "1px solid var(--cream-dark)",
          }}>
            {/* Affected by program banner */}
            {(() => {
              const dayAffectedRes = reservations.filter((r) => r.date === selectedDate && r.programAffected && !["cancelled", "completed", "noshow"].includes(r.status));
              return dayAffectedRes.length > 0 ? (
                <div className="mb-3 p-2.5 rounded-xl flex items-center justify-between" style={{ backgroundColor: "#FFF3E0", border: "2px solid #E6A817" }}>
                  <p className="text-xs font-bold" style={{ color: "#E6A817" }}>⚠️ {dayAffectedRes.length} rezervări afectate de program</p>
                  <button onClick={() => setPage("res-list")} className="px-2.5 py-1 rounded-lg text-[10px] font-bold" style={{ backgroundColor: "var(--error)", color: "white" }}>
                    Rezolvă în Rezervări
                  </button>
                </div>
              ) : null;
            })()}
            {/* Past unresolved banner */}
            {selectedDate < today && (() => {
              const unresolvedRes = reservations.filter((r) => r.date === selectedDate && (r.unresolvedPastDay || ["arrived", "pending", "confirmed"].includes(r.status)));
              return unresolvedRes.length > 0 ? (
                <div className="mb-3 p-2.5 rounded-xl" style={{ backgroundColor: "#FFF3E0", border: "2px solid #E6A817" }}>
                  <p className="text-xs font-bold mb-1" style={{ color: "#E6A817" }}>⚠️ {unresolvedRes.length} rezervări nerezolvate din această zi</p>
                  <p className="text-[10px]" style={{ color: "var(--warm-gray)" }}>Verifică dacă au venit sau nu — marchează Au Ajuns / No Show / Anulează.</p>
                </div>
              ) : null;
            })()}
            <div className="flex items-center justify-between mb-2">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold" style={{ fontFamily: "var(--font-display)", color: "var(--olive)", fontSize: 15 }}>
                    {selectedDate === today ? "Azi" : formatDate(selectedDate)}
                  </h3>
                  {selectedDate === today && (
                    <span className="flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[8px] font-bold" style={{ backgroundColor: "var(--olive)", color: "white" }}>
                      <span className="w-1.5 h-1.5 rounded-full led-blink" style={{ backgroundColor: "#7CFC00" }} /> LIVE
                    </span>
                  )}
                </div>
                {isSelectedClosed ? (
                  <span className="text-xs" style={{ color: "var(--error)" }}>Închis</span>
                ) : (
                  <span className="text-xs" style={{ color: "var(--warm-gray)" }}>
                    {formatDayHours(selectedDayHours)} · {dayResForStats.length} rez · {dayPeople}/{dailyCapacity} loc · {Math.round(dayOccupancy)}%
                  </span>
                )}
              </div>
              {!isSelectedClosed && selectedDate >= today && (
                <div className="flex gap-2">
                  {selectedDate === today && (
                    <button onClick={() => { setShowWalkin(!showWalkin); setShowAddForm(false); }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition"
                      style={{ backgroundColor: showWalkin ? "var(--cream-dark)" : STATUS_CONFIG.arrived.bg, color: showWalkin ? STATUS_CONFIG.arrived.color : STATUS_CONFIG.arrived.color, border: `2px solid ${STATUS_CONFIG.arrived.color}` }}>
                      {showWalkin ? <X size={13} /> : <Plus size={13} />}
                      {showWalkin ? "Anulează" : "Walk-in"}
                    </button>
                  )}
                  <button onClick={() => { setShowAddForm(!showAddForm); setShowWalkin(false); }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition"
                    style={{ backgroundColor: showAddForm ? "var(--cream-dark)" : "var(--olive)", color: showAddForm ? "var(--olive)" : "white" }}>
                    {showAddForm ? <X size={13} /> : <Plus size={13} />}
                    {showAddForm ? "Anulează" : "Adaugă Rezervare"}
                  </button>
                </div>
              )}
            </div>

            {/* Smart Alerts — only on today */}
            {selectedDate === today && !isSelectedClosed && (() => {
              const alerts = [];
              
              // Late reservations (confirmed but not arrived, 10+ min late)
              const lateRes = dayResActive.filter((r) => r.status === "confirmed" && nowMin >= timeToMin(r.time) + 10);
              lateRes.forEach((r) => {
                const minsLate = nowMin - timeToMin(r.time);
                alerts.push({ type: "late", icon: "⏰", text: `${r.name} — întârziere ${minsLate} min (${r.time})`, color: minsLate >= 30 ? "var(--error)" : "#E6A817", bg: minsLate >= 30 ? "#FDE8E0" : "#FFF3E0" });
              });

              // Unconfirmed reservations for today
              const pendingToday = dayResActive.filter((r) => r.status === "pending");
              if (pendingToday.length > 0) {
                alerts.push({ type: "pending", icon: "⏳", text: `${pendingToday.length} rezervări neconfirmate azi`, color: "#E6A817", bg: "#FFF3E0" });
              }

              // Peak hour insight
              const peakSlot = timeSlots.reduce((best, sl) => (!best || sl.hourOcc > best.hourOcc) ? sl : best, null);
              if (peakSlot && peakSlot.hourOcc >= 70) {
                const freeTables = totalTableCount - peakSlot.tablesOccupied;
                alerts.push({ type: "insight", icon: "📊", text: `Intervalul ${peakSlot.label} — ${Math.round(peakSlot.hourOcc)}% ocupare, ${freeTables} mese libere`, color: peakSlot.hourOcc >= 90 ? "var(--error)" : "#1565C0", bg: peakSlot.hourOcc >= 90 ? "#FDE8E0" : "#E3F2FD" });
              }

              // Tables to free alert (approaching end of reservation with next booking)
              const upcomingEnd = dayResActive.filter((r) => {
                if (r.status !== "arrived") return false;
                const rEnd = getReservationEndMin(timeToMin(r.time), r.duration || settings.reservationDuration || 90);
                return rEnd - nowMin > 0 && rEnd - nowMin <= 20;
              });
              upcomingEnd.forEach((r) => {
                const rEnd = getReservationEndMin(timeToMin(r.time), r.duration || settings.reservationDuration || 90);
                const minsLeft = rEnd - nowMin;
                alerts.push({ type: "turnover", icon: "🔄", text: `${r.tableName} — ${r.name} pleacă în ~${minsLeft} min`, color: "var(--olive)", bg: "#E8F0D8" });
              });

              if (alerts.length === 0) return null;
              return (
                <div className="mb-3 space-y-1">
                  {alerts.map((a, i) => (
                    <div key={i} className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium" style={{ backgroundColor: a.bg, color: a.color }}>
                      <span>{a.icon}</span>
                      <span>{a.text}</span>
                    </div>
                  ))}
                </div>
              );
            })()}

            {/* Time Slot Header */}
            {!isSelectedClosed && timeSlots.length > 0 && (
              <div className="mb-4 p-3 rounded-xl" style={{ backgroundColor: "var(--cream)" }}>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[10px] font-medium uppercase tracking-wider" style={{ color: "var(--warm-gray)" }}>Ocupare pe ore</p>
                  <p className="text-[10px]" style={{ color: "var(--warm-gray)" }}>{totalTableCount} mese · {totalSeats} locuri</p>
                </div>
                <div className="flex gap-2 overflow-x-auto pb-2 scroll-ios">
                  {timeSlots.map((sl, i) => {
                    const freeTables = totalTableCount - sl.tablesOccupied;
                    const barColor = sl.count === 0 ? "var(--cream-dark)" : freeTables === 0 ? "var(--error)" : sl.hourOcc > 50 ? "#E6A817" : "var(--olive)";
                    return (
                      <div key={i} className="flex-shrink-0 text-center" style={{ minWidth: 62 }}>
                        <p className="text-sm font-black mb-1" style={{ color: sl.count > 0 ? barColor : "var(--cream-dark)", fontFamily: "var(--font-display)" }}>
                          {sl.label}
                        </p>
                        <div className="w-full h-10 rounded-lg overflow-hidden relative" style={{ backgroundColor: "var(--white)" }}>
                          <div className="absolute bottom-0 left-0 right-0 rounded-lg transition-all" style={{ height: `${Math.max(sl.hourOcc, sl.count > 0 ? 10 : 0)}%`, backgroundColor: barColor, opacity: 0.7 }} />
                        </div>
                        {sl.count > 0 ? (
                          <div className="mt-1.5">
                            <p className="text-xs font-bold" style={{ color: barColor }}>{sl.tablesOccupied}/{totalTableCount} mese</p>
                            <p className="text-[10px] font-semibold" style={{ color: "var(--charcoal)" }}>{sl.people} pers</p>
                          </div>
                        ) : (
                          <p className="text-xs mt-1.5 font-medium" style={{ color: "var(--cream-dark)" }}>—</p>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Smart Insights */}
                {(() => {
                  const insights = [];
                  // Peak detection
                  const peakSlots = timeSlots.filter((s) => s.hourOcc >= 80);
                  if (peakSlots.length > 0) {
                    const peakRange = peakSlots.length === 1
                      ? `${peakSlots[0].label}`
                      : `${peakSlots[0].label}–${minToTime(timeToMin(peakSlots[peakSlots.length - 1].label) + 60)}`;
                    const maxOcc = Math.round(Math.max(...peakSlots.map((s) => s.hourOcc)));
                    insights.push({ icon: "🔥", text: `${peakRange} aproape full (${maxOcc}%)`, color: "var(--error)" });
                  }
                  // Low traffic windows
                  const lowSlots = timeSlots.filter((s) => s.count === 0 && timeToMin(s.label) >= (timeToMin(timeSlots[0]?.label) || 0));
                  if (lowSlots.length > 0 && timeSlots.length > lowSlots.length) {
                    insights.push({ icon: "💡", text: `${lowSlots.length} ${lowSlots.length === 1 ? "interval" : "intervale"} libere — bun pentru walk-in`, color: "var(--olive)" });
                  }
                  // Pending needing confirmation
                  const pendingToday = dayResActive.filter((r) => r.status === "pending");
                  if (pendingToday.length > 0) {
                    insights.push({ icon: "⏳", text: `${pendingToday.length} rezervări pending — de confirmat`, color: "#E6A817" });
                  }
                  // Late arrivals (today only, confirmed but 10+ min late)
                  if (selectedDate === today) {
                    const lateArrivals = dayResActive.filter((r) => r.status === "confirmed" && nowMin >= timeToMin(r.time) + 10 && nowMin < timeToMin(r.time) + 45);
                    if (lateArrivals.length > 0) {
                      insights.push({ icon: "⚠️", text: `${lateArrivals.length} ${lateArrivals.length === 1 ? "client" : "clienți"} cu întârziere`, color: "var(--error)" });
                    }
                  }
                  // Full tables alert
                  const fullSlots = timeSlots.filter((s) => s.tablesOccupied >= totalTableCount && s.count > 0);
                  if (fullSlots.length > 0) {
                    insights.push({ icon: "🚫", text: `${fullSlots.map((s) => s.label).join(", ")} — mese complet ocupate`, color: "var(--error)" });
                  }

                  return insights.length > 0 ? (
                    <div className="mt-2 space-y-1">
                      {insights.map((ins, i) => (
                        <p key={i} className="text-[10px] font-medium" style={{ color: ins.color }}>
                          {ins.icon} {ins.text}
                        </p>
                      ))}
                    </div>
                  ) : null;
                })()}
              </div>
            )}

            {/* Turnover Alert - tables to free up soon */}
            {selectedDate === today && !isSelectedClosed && (() => {
              const nowMin = timeToMin(`${String(new Date().getHours()).padStart(2, "0")}:${String(new Date().getMinutes()).padStart(2, "0")}`);
              const activeNow = dayResActive.filter((r) => {
                const rStart = timeToMin(r.time);
                const rEnd = getReservationEndMin(rStart, r.duration || settings.reservationDuration || 90);
                return r.status === "arrived" && nowMin >= rStart && nowMin < rEnd;
              });
              const alerts = [];
              activeNow.forEach((r) => {
                const rEnd = getReservationEndMin(timeToMin(r.time), r.duration || settings.reservationDuration || 90);
                const minsLeft = rEnd - nowMin;
                if (minsLeft > 15) return; // only show if ≤15 min left
                // Check if there's a next reservation on same table within 10 min after end
                const tableIds = r.tableIds || [r.tableId];
                const nextRes = dayResActive.find((nr) => {
                  if (nr.id === r.id) return false;
                  const nrIds = nr.tableIds || [nr.tableId];
                  if (!tableIds.some((id) => nrIds.includes(id))) return false;
                  const nrStart = timeToMin(nr.time);
                  return nrStart >= rEnd && nrStart <= rEnd + 10;
                });
                if (nextRes) {
                  alerts.push({ res: r, minsLeft, nextRes, endTime: minToTime(rEnd) });
                }
              });
              if (alerts.length === 0) return null;
              return (
                <div className="mb-3 p-3 rounded-xl" style={{ backgroundColor: "#FFF3E0", border: "1px solid #E6A817" }}>
                  <p className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: "#E6A817" }}>⚠️ Mese de eliberat</p>
                  <div className="space-y-1.5">
                    {alerts.map((a) => (
                      <div key={a.res.id} className="flex items-center gap-2 text-xs">
                        <span className="font-bold" style={{ color: a.minsLeft <= 5 ? "var(--error)" : "#E6A817" }}>
                          {a.minsLeft <= 0 ? "ACUM" : `${a.minsLeft} min`}
                        </span>
                        <span className="font-medium">{a.res.tableName}</span>
                        <span style={{ color: "var(--warm-gray)" }}>({a.res.name} · {a.res.partySize} pers)</span>
                        <span style={{ color: "var(--warm-gray)" }}>→</span>
                        <span className="font-medium" style={{ color: "var(--olive)" }}>{a.nextRes.name} la {a.nextRes.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Inline Add Form */}
            {showAddForm && !isSelectedClosed && (
              <div className="mb-4 p-3 rounded-xl anim-scale-in" style={{ backgroundColor: "var(--cream)", border: "1px dashed var(--olive-light)" }}>
                <InlineAddReservation
                  date={selectedDate} tables={tables} reservations={reservations}
                  hours={hours} settings={settings} onAdd={handleAddReservation}
                  onCancel={() => setShowAddForm(false)} showToast={showToast}
                />
              </div>
            )}

            {/* Walk-in Form */}
            {showWalkin && !isSelectedClosed && (
              <div className="mb-4 p-3 rounded-xl anim-scale-in" style={{ backgroundColor: STATUS_CONFIG.arrived.bg, border: `1px dashed ${STATUS_CONFIG.arrived.color}` }}>
                <InlineWalkin
                  date={selectedDate} tables={tables} reservations={reservations}
                  settings={settings} hours={hours} onAdd={(res) => { handleAddReservation(res); setShowWalkin(false); }}
                  onCancel={() => setShowWalkin(false)} showToast={showToast}
                />
              </div>
            )}

            {/* Active Reservations */}
            {isSelectedClosed ? (
              <div className="text-center py-8 opacity-50">
                <XCircle size={28} className="mx-auto mb-2" />
                <p className="text-sm">Închis în această zi.</p>
              </div>
            ) : dayResActive.length === 0 && !showAddForm ? (
              <div className="text-center py-8 opacity-50">
                <Calendar size={28} className="mx-auto mb-2" />
                <p className="text-sm">Nicio rezervare.</p>
                <button onClick={() => setShowAddForm(true)} className="mt-2 text-xs font-medium underline" style={{ color: "var(--olive)" }}>
                  Adaugă prima rezervare →
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {dayResActive.map((r) => (
                  <DayResCard key={r.id} reservation={r} onStatusChange={requestStatusChange} onCancel={(id) => requestStatusChange(id, "cancelled")} onEditField={handleEditField} tables={tables} reservations={reservations} isToday={selectedDate === today} isPast={selectedDate < today} />
                ))}
              </div>
            )}

            {/* Finished - Au Plecat (purple) */}
            {dayResFinished.length > 0 && (
              <div className="mt-4 pt-3" style={{ borderTop: "1px dashed var(--cream-dark)" }}>
                <p className="text-[10px] font-medium uppercase tracking-wider mb-2" style={{ color: STATUS_CONFIG.completed.color }}>👋 Au Plecat ({dayResFinished.length})</p>
                <div className="space-y-1">
                  {dayResFinished.map((r) => (
                    <div key={r.id} className="flex items-center gap-2 p-2 rounded-lg" style={{ backgroundColor: STATUS_CONFIG.completed.bg, opacity: 0.7 }}>
                      <span className="text-xs font-bold" style={{ color: STATUS_CONFIG.completed.color }}>{r.time}</span>
                      <span className="text-xs font-medium flex-1">{r.name}</span>
                      <span className="text-xs" style={{ color: "var(--warm-gray)" }}>{r.partySize} pers · {r.tableName}</span>
                      <button onClick={() => directStatusChange(r.id, "arrived")}
                        className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-medium transition hover:shadow-sm"
                        style={{ backgroundColor: "var(--white)", color: STATUS_CONFIG.arrived.color, border: `1px solid ${STATUS_CONFIG.arrived.color}` }}>
                        <RefreshCw size={10} /> Recuperează
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* No Show (dark red) */}
            {dayResNoShow.length > 0 && (
              <div className="mt-3 pt-3" style={{ borderTop: "1px dashed var(--cream-dark)" }}>
                <p className="text-[10px] font-medium uppercase tracking-wider mb-2" style={{ color: STATUS_CONFIG.noshow.color }}>👻 No Show ({dayResNoShow.length})</p>
                <div className="space-y-1">
                  {dayResNoShow.map((r) => (
                    <div key={r.id} className="flex items-center gap-2 p-2 rounded-lg" style={{ backgroundColor: STATUS_CONFIG.noshow.bg, opacity: 0.7 }}>
                      <span className="text-xs font-bold" style={{ color: STATUS_CONFIG.noshow.color }}>{r.time}</span>
                      <span className="text-xs font-medium flex-1">{r.name}</span>
                      <span className="text-xs" style={{ color: "var(--warm-gray)" }}>{r.partySize} pers · {r.tableName}</span>
                      <button onClick={() => directStatusChange(r.id, "arrived")}
                        className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-medium"
                        style={{ backgroundColor: "var(--white)", color: STATUS_CONFIG.arrived.color, border: `1px solid ${STATUS_CONFIG.arrived.color}` }}>
                        <RefreshCw size={10} /> Au venit totuși
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Cancelled (red) */}
            {dayResCancelled.length > 0 && (
              <div className="mt-3 pt-3" style={{ borderTop: "1px dashed var(--cream-dark)" }}>
                <p className="text-[10px] font-medium uppercase tracking-wider mb-2" style={{ color: "var(--error)" }}>✕ Anulate ({dayResCancelled.length})</p>
                <div className="space-y-1">
                  {dayResCancelled.map((r) => (
                    <div key={r.id} className="flex items-center gap-2 p-2 rounded-lg" style={{ backgroundColor: STATUS_CONFIG.cancelled.bg, opacity: 0.6 }}>
                      <span className="text-xs font-bold" style={{ color: "var(--error)" }}>{r.time}</span>
                      <span className="text-xs flex-1" style={{ textDecoration: "line-through" }}>{r.name}</span>
                      <span className="text-xs" style={{ color: "var(--warm-gray)" }}>{r.partySize} pers</span>
                      <button onClick={() => directStatusChange(r.id, "confirmed")}
                        className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-medium transition hover:shadow-sm"
                        style={{ backgroundColor: "var(--white)", color: STATUS_CONFIG.confirmed.color, border: `1px solid ${STATUS_CONFIG.confirmed.color}` }}>
                        <RefreshCw size={10} /> Recuperează
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Inline Add Reservation Form (compact, for calendar day view)
function InlineAddReservation({ date, tables, reservations, hours, settings, onAdd, onCancel, showToast }) {
  const [form, setForm] = useState({ time: "", customTime: "", partySize: 2, zone: "any", name: "", phone: "", email: "", notes: "", source: "phone" });
  const [useCustomTime, setUseCustomTime] = useState(false);
  const [availableSlots, setAvailableSlots] = useState([]);

  useEffect(() => {
    const dayHours = normalizeDay(resolveHoursForDate(hours, date));
    if (!dayHours || dayHours.closed || !dayHours.slots?.length) { setAvailableSlots([]); return; }
    const slots = getAvailableSlots(date, hours, settings, reservations, tables);
    let available = slots.filter((slot) => hasAvailability(date, slot, form.partySize, form.zone, tables, reservations, settings));
    // Block past slots on today
    const todayStr = toDateStr(new Date());
    if (date === todayStr) {
      const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
      available = available.filter((slot) => timeToMin(slot) >= nowMin);
    }
    // Block all slots on past dates
    if (date < todayStr) available = [];
    setAvailableSlots(available);
  }, [date, form.partySize, form.zone, hours, reservations, tables, settings]);

  const effectiveTime = useCustomTime ? form.customTime : form.time;

  const handleSubmit = () => {
    if (!effectiveTime) { showToast("Selectează o oră!", "error"); return; }
    const todayStr = toDateStr(new Date());
    if (date < todayStr) { showToast("Nu poți adăuga rezervări în trecut!", "error"); return; }
    if (date === todayStr && timeToMin(effectiveTime) < new Date().getHours() * 60 + new Date().getMinutes()) {
      showToast("Nu poți rezerva pe o oră deja trecută!", "error"); return;
    }
    // Check if within 60 min of closing
    const dh = normalizeDay(resolveHoursForDate(hours, date));
    if (dh && dh.slots?.length) {
      const lastClose = Math.max(...dh.slots.map((s) => timeToMin(s.close)));
      if (timeToMin(effectiveTime) > lastClose - 60) {
        showToast("Nu se acceptă rezervări cu mai puțin de 1 oră înainte de închidere.", "error"); return;
      }
    }
    const avail = getAvailableTablesForSlot(date, effectiveTime, form.partySize, form.zone, tables, reservations, settings);
    if (avail.length === 0) { showToast("Nu mai sunt locuri disponibile!", "error"); return; }
    const table = avail[0];
    onAdd({
      id: generateId(), date, time: effectiveTime, partySize: form.partySize,
      zone: table.zone, tableId: table.combined ? table.tableIds[0] : table.id,
      tableIds: table.tableIds || [table.id], tableName: table.name,
      name: form.name, email: form.email, phone: form.phone, notes: form.notes,
      status: (form.source === "phone" || form.source === "walkin") ? "confirmed" : "pending",
      source: form.source, duration: settings.reservationDuration, createdAt: new Date().toISOString(),
    });
  };

  const TapGroup = ({ label, options, value, onChange }) => (
    <div className="mb-3">
      <label className="block text-[10px] font-medium mb-1.5 uppercase tracking-wider" style={{ color: "var(--warm-gray)" }}>{label}</label>
      <div className="flex gap-1.5 flex-wrap">
        {options.map((opt) => (
          <button key={opt.value} onClick={() => onChange(opt.value)}
            className="px-3 py-1.5 rounded-xl text-xs font-medium transition-all"
            style={{
              backgroundColor: value === opt.value ? "var(--olive)" : "var(--white)",
              color: value === opt.value ? "white" : "var(--charcoal)",
              border: value === opt.value ? "2px solid var(--olive-dark)" : "2px solid var(--cream-dark)",
            }}>
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );

  return (
    <div>
      <h4 className="font-bold text-xs mb-3" style={{ color: "var(--olive)" }}>Rezervare nouă — {formatDate(date)}</h4>

      <TapGroup label="Sursă" value={form.source} onChange={(v) => setForm({ ...form, source: v })}
        options={[{ value: "phone", label: "📞 Telefon" }, { value: "email", label: "📧 Email" }, { value: "walkin", label: "🚶 Walk-in" }, { value: "website", label: "🌐 Site" }]} />

      <TapGroup label="Persoane" value={form.partySize} onChange={(v) => setForm({ ...form, partySize: v })}
        options={[1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ value: n, label: `${n}` }))} />

      <TapGroup label="Zonă" value={form.zone} onChange={(v) => setForm({ ...form, zone: v })}
        options={[
          { value: "any", label: "Oriunde" },
          { value: "interior", label: "🏠 Interior" },
          ...(isTerraceActive(tables, date) ? [{ value: "terrace", label: "☀️ Terasă" }] : []),
        ]} />

      {/* Time selection */}
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1.5">
          <label className="text-[10px] font-medium uppercase tracking-wider" style={{ color: "var(--warm-gray)" }}>Oră</label>
          <button onClick={() => setUseCustomTime(!useCustomTime)} className="text-[10px] font-medium underline" style={{ color: "var(--olive)" }}>
            {useCustomTime ? "Alege din sloturi" : "Oră custom"}
          </button>
        </div>
        {useCustomTime ? (
          <input type="time" value={form.customTime} onChange={(e) => setForm({ ...form, customTime: e.target.value })}
            className="px-3 py-2 rounded-xl border text-sm w-full" style={{ borderColor: "var(--cream-dark)", backgroundColor: "var(--white)" }} />
        ) : availableSlots.length === 0 ? (
          <p className="text-xs p-2 rounded-lg text-center" style={{ backgroundColor: "var(--white)", color: "var(--warm-gray)" }}>Nicio disponibilitate.</p>
        ) : (
          <div className="flex gap-1.5 flex-wrap">
            {availableSlots.map((s) => (
              <button key={s} onClick={() => setForm({ ...form, time: s })}
                className="px-3 py-1.5 rounded-xl text-xs font-medium transition-all"
                style={{
                  backgroundColor: form.time === s ? "var(--olive)" : "var(--white)",
                  color: form.time === s ? "white" : "var(--charcoal)",
                  border: form.time === s ? "2px solid var(--olive-dark)" : "2px solid var(--cream-dark)",
                }}>
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Input label="Nume *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Nume" />
        <Input label="Telefon" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+40..." />
      </div>
      <Input label="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@..." />

      <div className="flex justify-end gap-2 mt-2">
        <Btn size="sm" variant="ghost" onClick={onCancel}>Anulează</Btn>
        <Btn size="sm" disabled={!effectiveTime || !form.name} onClick={handleSubmit} style={{ opacity: (!effectiveTime || !form.name) ? 0.5 : 1 }}>
          <Plus size={13} /> Adaugă
        </Btn>
      </div>
    </div>
  );
}

// Walk-in: quick add for someone who walks in without reservation
function InlineWalkin({ date, tables, reservations, settings, hours, onAdd, onCancel, showToast }) {
  const [partySize, setPartySize] = useState(2);
  const [selectedTable, setSelectedTable] = useState(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [showContact, setShowContact] = useState(false);
  const [quickReserve, setQuickReserve] = useState(null); // { time, table }

  const now = new Date();
  const nowTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const nowMin = timeToMin(nowTime);

  // Walk-in start time = max(now, opening time)
  const dayHoursWalkin = normalizeDay(resolveHoursForDate(hours, date));
  const openingMin = (dayHoursWalkin && !dayHoursWalkin.closed && dayHoursWalkin.slots?.length)
    ? Math.min(...dayHoursWalkin.slots.map((s) => timeToMin(s.open)))
    : nowMin;
  const effectiveStartMin = Math.max(nowMin, openingMin);
  const currentTime = minToTime(effectiveStartMin);
  const currentMin = effectiveStartMin;
  const needFreeUntil = getReservationEndMin(currentMin, settings.reservationDuration || 90);
  const isBeforeOpening = nowMin < openingMin;

  // All active tables with zone
  const allTables = [
    ...(tables.interior || []).filter(Boolean).filter((t) => t.active).map((t) => ({ ...t, zone: "interior" })),
    ...(isTerraceActive(tables, date) ? (tables.terrace || []).filter(Boolean).filter((t) => t.active).map((t) => ({ ...t, zone: "terrace" })) : []),
  ];

  const dayRes = reservations.filter((r) => r.date === date && !["cancelled","completed","noshow"].includes(r.status));

  const isTableFreeNow = (t) => {
    return !dayRes.some((r) => {
      const ids = r.tableIds || [r.tableId];
      if (!ids.includes(t.id)) return false;
      const rStart = timeToMin(r.time);
      const rEnd = getReservationEndMin(rStart, r.duration || settings.reservationDuration || 90);
      return currentMin < rEnd && needFreeUntil > rStart;
    });
  };

  const freeTablesAll = allTables.filter(isTableFreeNow);

  // Single tables that fit
  const singleTables = freeTablesAll
    .filter((t) => t.seats >= partySize)
    .sort((a, b) => (a.seats - partySize) - (b.seats - partySize));

  // Combined tables (when no single table fits or all are too wasteful)
  const combos = [];
  if (singleTables.length === 0 || (singleTables.length > 0 && singleTables[0].seats > partySize + 2)) {
    const combinables = freeTablesAll.filter((t) => t.combinable);
    for (let a = 0; a < combinables.length; a++) {
      for (let b = a + 1; b < combinables.length; b++) {
        const total = combinables[a].seats + combinables[b].seats;
        if (total >= partySize && combinables[a].zone === combinables[b].zone) {
          combos.push({
            id: `combo:${combinables[a].id}+${combinables[b].id}`,
            name: `${combinables[a].name} + ${combinables[b].name}`,
            seats: total,
            zone: combinables[a].zone,
            tableIds: [combinables[a].id, combinables[b].id],
            shape: "rect",
            combined: true,
          });
        }
      }
    }
    combos.sort((a, b) => (a.seats - partySize) - (b.seats - partySize));
  }

  const allOptions = [...singleTables.map((t) => ({ ...t, combined: false, tableIds: [t.id] })), ...combos];

  const handleSubmit = () => {
    if (!selectedTable) { showToast("Selectează o masă!", "error"); return; }
    const opt = allOptions.find((t) => (t.combined ? t.id : t.id) === selectedTable);
    if (!opt) return;
    onAdd({
      id: generateId(), date, time: currentTime, partySize,
      zone: opt.zone || "interior",
      tableId: opt.combined ? opt.tableIds[0] : opt.id,
      tableIds: opt.tableIds,
      tableName: opt.name,
      name: name || "Walk-in", email: email || "", phone: phone || "",
      notes: "Walk-in",
      status: "arrived", source: "walkin", duration: settings.reservationDuration,
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <div>
      <h4 className="font-bold text-xs mb-3" style={{ color: "#1565C0" }}>
        🚶 Walk-in — {isBeforeOpening ? `de la ${currentTime} (deschidere)` : currentTime} · liber până la {minToTime(needFreeUntil)}
      </h4>

      {/* Party size */}
      <div className="mb-3">
        <label className="text-[10px] font-medium uppercase tracking-wider mb-1.5 block" style={{ color: "var(--warm-gray)" }}>Persoane</label>
        <div className="flex gap-1.5 flex-wrap">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <button key={n} onClick={() => { setPartySize(n); setSelectedTable(null); }}
              className="px-3 py-1.5 rounded-xl text-xs font-medium transition-all"
              style={{
                backgroundColor: partySize === n ? "#1565C0" : "var(--white)",
                color: partySize === n ? "white" : "var(--charcoal)",
                border: partySize === n ? "2px solid #0D47A1" : "2px solid var(--cream-dark)",
              }}>
              {n}
            </button>
          ))}
        </div>
      </div>

      {/* Available tables + combos */}
      <div className="mb-3">
        <label className="text-[10px] font-medium uppercase tracking-wider mb-1.5 block" style={{ color: "var(--warm-gray)" }}>
          {singleTables.length > 0 ? `Mese libere (${singleTables.length})` : "Nicio masă singură"}{combos.length > 0 ? ` + ${combos.length} combo-uri` : ""}
        </label>
        {allOptions.length === 0 ? (() => {
          // Find next available slot today for this party size
          const dayHours = normalizeDay(resolveHoursForDate({ base: DEFAULT_HOURS, ...settings }, date));
          let nextAvail = null;
          // Scan every 30 min from now until closing
          // Start scanning from next :00 or :30 boundary
          const nextBoundary = currentMin % 30 === 0 ? currentMin + 30 : currentMin + (30 - currentMin % 30);
          for (let scanMin = nextBoundary; scanMin < 24 * 60; scanMin += 30) {
            const scanEnd = getReservationEndMin(scanMin, settings.reservationDuration || 90);
            // Check if any table (single or combo) is free at this time
            const freeAtScan = allTables.filter((t) => {
              if (t.seats < partySize) return false;
              return !dayRes.some((r) => {
                const ids = r.tableIds || [r.tableId];
                if (!ids.includes(t.id)) return false;
                const rStart = timeToMin(r.time);
                const rEnd = getReservationEndMin(rStart, r.duration || settings.reservationDuration || 90);
                return scanMin < rEnd && scanEnd > rStart;
              });
            });
            if (freeAtScan.length > 0) {
              nextAvail = { time: minToTime(scanMin), table: freeAtScan.sort((a, b) => (a.seats - partySize) - (b.seats - partySize))[0] };
              break;
            }
          }
          return (
            <div className="text-xs p-3 rounded-xl" style={{ backgroundColor: "var(--white)" }}>
              <p className="mb-2 text-center" style={{ color: "var(--warm-gray)" }}>Nu sunt mese libere acum pentru {partySize} persoane.</p>
              {nextAvail ? (
                <div className="text-center">
                  <p className="font-medium mb-2" style={{ color: "#1565C0" }}>
                    Prima masă liberă: <strong>{nextAvail.table.name}</strong> ({nextAvail.table.seats} loc) la <strong>{nextAvail.time}</strong>
                  </p>
                  <button onClick={() => setQuickReserve({ time: nextAvail.time, table: nextAvail.table })}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition"
                    style={{ backgroundColor: "#1565C0", color: "white" }}>
                    <Calendar size={14} /> Rezervă la {nextAvail.time}
                  </button>
                </div>
              ) : (
                <p className="font-medium text-center" style={{ color: "var(--error)" }}>Nu mai avem mese azi pentru {partySize} persoane.</p>
              )}
            </div>
          );
        })() : (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
            {allOptions.map((t) => {
              const tid = t.combined ? t.id : t.id;
              const isSel = selectedTable === tid;
              return (
                <button key={tid} onClick={() => setSelectedTable(tid)}
                  className="p-2 rounded-xl flex flex-col items-center gap-0.5 transition"
                  style={{
                    backgroundColor: isSel ? "#1565C0" : t.combined ? "#E3F2FD" : "var(--white)",
                    color: isSel ? "white" : "var(--charcoal)",
                    border: isSel ? "2px solid #0D47A1" : t.combined ? "2px dashed #1565C0" : "2px solid var(--cream-dark)",
                  }}>
                  <TableIcon shape={t.shape || "square"} seats={t.seats} size={26} active selected={isSel} />
                  <span className="text-[10px] font-medium truncate w-full text-center">{t.name}</span>
                  <span className="text-[9px]">{t.seats} loc · {t.zone === "interior" ? "Int" : "Ter"}</span>
                  {t.combined && <span className="text-[8px] font-semibold" style={{ color: isSel ? "white" : "#1565C0" }}>COMBO</span>}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Contact info - visible button */}
      <div className="mb-3">
        <button onClick={() => setShowContact(!showContact)}
          className="flex items-center gap-2 w-full px-3 py-2 rounded-xl text-xs font-medium transition"
          style={{
            backgroundColor: showContact ? "#E3F2FD" : "var(--white)",
            color: "#1565C0",
            border: showContact ? "2px solid #1565C0" : "2px solid var(--cream-dark)",
          }}>
          <Users size={14} />
          {showContact ? "Ascunde date contact" : "Adaugă date contact — creează profil client"}
        </button>
      </div>
      {showContact && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-3">
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nume"
            className="px-3 py-2 rounded-xl border text-xs" style={{ borderColor: "var(--cream-dark)", backgroundColor: "var(--white)" }} />
          <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Telefon"
            className="px-3 py-2 rounded-xl border text-xs" style={{ borderColor: "var(--cream-dark)", backgroundColor: "var(--white)" }} />
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email"
            className="px-3 py-2 rounded-xl border text-xs" style={{ borderColor: "var(--cream-dark)", backgroundColor: "var(--white)" }} />
        </div>
      )}

      <div className="flex justify-end gap-2">
        <Btn size="sm" variant="ghost" onClick={onCancel}>Anulează</Btn>
        <Btn size="sm" disabled={!selectedTable} onClick={handleSubmit}
          style={{ opacity: !selectedTable ? 0.5 : 1, backgroundColor: "#1565C0", color: "white" }}>
          <Plus size={13} /> Adaugă Walk-in
        </Btn>
      </div>

      {/* Quick Reserve Modal */}
      <Modal isOpen={!!quickReserve} onClose={() => setQuickReserve(null)} title={`Rezervă la ${quickReserve?.time}`}>
        {quickReserve && (
          <div>
            <div className="p-3 rounded-xl mb-4 flex items-center gap-3" style={{ backgroundColor: "#E3F2FD" }}>
              <TableIcon shape={quickReserve.table.shape} seats={quickReserve.table.seats} size={32} active />
              <div>
                <p className="font-bold text-sm">{quickReserve.table.name} · {quickReserve.table.seats} locuri</p>
                <p className="text-xs" style={{ color: "var(--warm-gray)" }}>{quickReserve.time} · {partySize} persoane · {quickReserve.table.zone === "interior" ? "Interior" : "Terasă"}</p>
              </div>
            </div>
            <Input label="Nume *" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nume client" />
            <div className="grid grid-cols-2 gap-2">
              <Input label="Telefon" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+40 7xx xxx xxx" />
              <Input label="Email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="email@..." />
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Btn variant="ghost" onClick={() => setQuickReserve(null)}>Anulează</Btn>
              <Btn disabled={!name.trim()} onClick={() => {
                onAdd({
                  id: generateId(), date, time: quickReserve.time, partySize,
                  zone: quickReserve.table.zone || "interior",
                  tableId: quickReserve.table.id, tableIds: [quickReserve.table.id],
                  tableName: quickReserve.table.name,
                  name: name.trim(), email: email || "", phone: phone || "",
                  notes: "Rezervare din Walk-in",
                  status: "confirmed", source: "walkin", duration: settings.reservationDuration,
                  createdAt: new Date().toISOString(),
                });
                setQuickReserve(null);
              }} style={{ opacity: !name.trim() ? 0.5 : 1, backgroundColor: "#1565C0", color: "white" }}>
                <Calendar size={13} /> Rezervă
              </Btn>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

// Status config used across components
// ============================================================
// CLIENT PROFILING
// ============================================================
function buildClientProfiles(reservations, clientOverrides = {}) {
  const today = toDateStr(new Date());

  // Manual merges from overrides (Union-Find)
  const parent = {};
  const find = (x) => { if (!parent[x]) parent[x] = x; return parent[x] === x ? x : (parent[x] = find(parent[x])); };
  const union = (a, b) => { parent[find(a)] = find(b); };
  const merges = clientOverrides.__merges || [];
  merges.forEach(([a, b]) => union(a, b));

  // Identify each reservation by primary key: phone > email > name
  const clients = {};
  reservations.forEach((r) => {
    const phone = (r.phone || "").replace(/\s/g, "").toLowerCase();
    const email = (r.email || "").toLowerCase().trim();
    let key = phone ? `p:${phone}` : email ? `e:${email}` : `n:${(r.name || "unknown").toLowerCase().trim()}`;
    // Apply manual merges
    key = find(key);

    if (!clients[key]) {
      clients[key] = {
        key, name: r.name || "", phones: new Set(), emails: new Set(),
        totalReservations: 0, pastReservations: 0, honoredReservations: 0, cancelledReservations: 0,
        futureReservations: 0, totalPeople: 0, firstVisit: r.date, lastVisit: r.date, reservationIds: [],
      };
    }

    const c = clients[key];
    c.totalReservations++;
    c.reservationIds.push(r.id);
    c.totalPeople += r.partySize;
    if (r.name && r.name.length > (c.name?.length || 0)) c.name = r.name;
    const phoneRaw = (r.phone || "").trim();
    const emailRaw = (r.email || "").trim();
    if (phoneRaw) c.phones.add(phoneRaw);
    if (emailRaw) c.emails.add(emailRaw);
    if (r.date < c.firstVisit) c.firstVisit = r.date;
    if (r.date > c.lastVisit) c.lastVisit = r.date;
    if (r.date <= today) {
      c.pastReservations++;
      if (r.status === "completed" || r.status === "arrived") c.honoredReservations++;
      if (r.status === "cancelled" || r.status === "noshow") c.cancelledReservations++;
    } else {
      c.futureReservations++;
    }
  });

  const profiles = Object.values(clients).map((c) => ({
    ...c,
    phones: [...c.phones].slice(0, 3),
    emails: [...c.emails].slice(0, 3),
  }));

  // Apply client overrides
  profiles.forEach((c) => {
    const ov = clientOverrides[c.key];
    if (ov) {
      if (ov.name) c.name = ov.name;
      if (ov.phones) c.phones = ov.phones;
      if (ov.emails) c.emails = ov.emails;
      if (ov.birthday) c.birthday = ov.birthday;
    }
  });

  // Calculate Top 10%
  const sorted = [...profiles].sort((a, b) => b.honoredReservations - a.honoredReservations);
  const top10Threshold = sorted.length > 0 ? sorted[Math.max(0, Math.floor(sorted.length * 0.1) - 1)]?.honoredReservations : Infinity;

  profiles.forEach((c) => {
    c.honorRate = c.pastReservations > 0 ? Math.round((c.honoredReservations / c.pastReservations) * 100) : 0;
    if (c.honoredReservations === 0) {
      c.tier = "new"; c.tierLabel = "Client Nou"; c.tierColor = "#8A8475"; c.tierBg = "var(--cream)";
    } else if (c.honoredReservations >= top10Threshold && top10Threshold > 0) {
      c.tier = "top"; c.tierLabel = "Top 10%"; c.tierColor = "#B8860B"; c.tierBg = "#FFF8E1";
    } else {
      c.tier = "returning"; c.tierLabel = "Recurent"; c.tierColor = "var(--olive)"; c.tierBg = "#E8F0D8";
    }
  });

  return profiles;
}

function getClientTier(reservations, phone, email, clientOverrides) {
  const profiles = buildClientProfiles(reservations, clientOverrides);
  const phoneNorm = (phone || "").replace(/\s/g, "").toLowerCase();
  const emailNorm = (email || "").toLowerCase().trim();
  const match = profiles.find((c) => {
    if (phoneNorm && c.phones.some((p) => p.replace(/\s/g, "").toLowerCase() === phoneNorm)) return true;
    if (emailNorm && c.emails.some((e) => e.toLowerCase().trim() === emailNorm)) return true;
    return false;
  });
  return match || { tier: "new", tierLabel: "Client Nou", tierColor: "#8A8475", tierBg: "var(--cream)", honoredReservations: 0, totalReservations: 0 };
}

function ClientBadge({ reservations, phone, email, compact = false }) {
  const client = getClientTier(reservations, phone, email);
  return (
    <span className={`text-[${compact ? 9 : 10}px] px-${compact ? 1.5 : 2} py-0.5 rounded-full font-medium`} style={{ backgroundColor: client.tierBg, color: client.tierColor }}>
      {client.tier === "top" ? "⭐" : client.tier === "returning" ? "↻" : "🆕"}{!compact && ` ${client.tierLabel}`}{!compact && client.honoredReservations > 0 && ` (${client.honoredReservations})`}
    </span>
  );
}

const STATUS_CONFIG = {
  pending: { bg: "#FFF3E0", color: "#E6A817", label: "Pending", icon: "⏳" },
  confirmed: { bg: "#E8F0D8", color: "#4A5D23", label: "Confirmată", icon: "✓" },
  arrived: { bg: "#E3F2FD", color: "#1565C0", label: "Au Ajuns", icon: "🏠" },
  completed: { bg: "#E8E0F0", color: "#6B21A8", label: "Au Plecat", icon: "👋" },
  noshow: { bg: "#F3E0E0", color: "#8B0000", label: "No Show", icon: "👻" },
  cancelled: { bg: "#FDE8E0", color: "#C4533A", label: "Anulată", icon: "✕" },
};
const STATUS_FLOW = ["pending", "confirmed", "arrived", "completed"];

// Day Reservation Card with status toggle buttons and clickable fields
function DayResCard({ reservation: r, onStatusChange, onCancel, onEditField, tables, reservations, isToday, isPast }) {
  const st = STATUS_CONFIG[r.status] || STATUS_CONFIG.pending;
  const sourceLabels = { website: "🌐", phone: "📞", email: "📧", walkin: "🚶" };

  const allTables = [...(tables?.interior || []), ...(tables?.terrace || [])].filter(Boolean);
  const tableData = allTables.find((t) => t.id === r.tableId);

  const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
  const resMin = timeToMin(r.time);
  const canNoShow = isToday && (r.status === "pending" || r.status === "confirmed") && nowMin >= resMin + 15;
  const minsLate = nowMin - resMin;

  const isActiveStatus = !["cancelled", "completed", "noshow"].includes(r.status);
  // Today: full flow. Past: Au Plecat + No Show. Future: Pending/Confirmed only.
  const todayFlow = isToday ? STATUS_FLOW : isPast ? [] : ["pending", "confirmed"];

  return (
    <div className="p-3 rounded-xl transition" style={{
      backgroundColor: r.programAffected ? "#FFF3E0" : "var(--cream)",
      border: r.programAffected ? "2px solid #E6A817" : "1px solid var(--cream-dark)"
    }}>
      <div className="flex items-start sm:items-center gap-2 flex-wrap sm:flex-nowrap">
        {/* Table icon - clickable to change table */}
        <button className="flex-shrink-0 rounded-lg p-0.5 transition hover:ring-2 hover:ring-olive-light" onClick={() => onEditField?.(r.id, "table")} title="Schimbă masa">
          <TableIcon shape={tableData?.shape || "square"} seats={tableData?.seats || r.partySize} size={34} active={true} combinable={tableData?.combinable} />
        </button>
        {/* Time - clickable to change */}
        <button className="text-center min-w-[40px] rounded-lg px-1 py-0.5 transition hover:bg-white" onClick={() => onEditField?.(r.id, "time")} title="Schimbă ora">
          <p className="text-sm font-bold" style={{ color: "var(--olive)" }}>{r.time}</p>
        </button>
        {/* Info - name clickable */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            <button className="font-medium text-sm rounded-lg px-1 transition hover:bg-white hover:underline" onClick={() => onEditField?.(r.id, "details")} title="Editează detalii">
              {r.name}
            </button>
            {r.programAffected && <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold" style={{ backgroundColor: "#E6A817", color: "white" }}>⚠️ Afectată</span>}
            {isToday && r.status === "confirmed" && minsLate >= 10 && (
              <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold led-blink" style={{ backgroundColor: minsLate >= 30 ? "var(--error)" : "#E6A817", color: "white" }}>
                ⏰ +{minsLate} min
              </span>
            )}
            <ClientBadge reservations={reservations || []} phone={r.phone} email={r.email} compact />
            <span className="text-xs">{sourceLabels[r.source] || r.source}</span>
          </div>
          <div className="flex items-center gap-2 text-[11px]" style={{ color: "var(--warm-gray)" }}>
            <span>{r.partySize} pers</span>
            <span>{r.tableName}</span>
            <span>{r.zone === "interior" ? "Int" : "Ter"}</span>
          </div>
        </div>
        {/* Cancel button */}
        {r.status !== "cancelled" && (
          <button onClick={() => onCancel(r.id)}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-medium transition hover:shadow-sm"
            style={{ backgroundColor: "#FDE8E0", color: "var(--error)" }}>
            <XCircle size={14} /> Anulează
          </button>
        )}
      </div>
      {/* Status toggle buttons */}
      {isActiveStatus && (
        <div className="flex gap-1.5 mt-2 ml-0 sm:ml-[76px] flex-wrap">
          {/* Today: full status flow */}
          {todayFlow.map((s) => {
            const sc = STATUS_CONFIG[s];
            const isActive = r.status === s;
            return (
              <button key={s} onClick={() => !isActive && onStatusChange(r.id, s)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all"
                style={{
                  backgroundColor: isActive ? sc.bg : "var(--white)",
                  color: isActive ? sc.color : "var(--warm-gray)",
                  border: isActive ? `2px solid ${sc.color}` : "2px solid var(--cream-dark)",
                  fontWeight: isActive ? 700 : 500,
                }}>
                {sc.icon} {sc.label}
              </button>
            );
          })}
          {/* Past: retrospective buttons */}
          {isPast && (r.status === "pending" || r.status === "confirmed" || r.status === "arrived") && (
            <>
              <button onClick={() => onStatusChange(r.id, "completed")}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all"
                style={{ backgroundColor: STATUS_CONFIG.completed.bg, color: STATUS_CONFIG.completed.color, border: `2px solid ${STATUS_CONFIG.completed.color}` }}>
                👋 Au Venit
              </button>
              <button onClick={() => onStatusChange(r.id, "noshow")}
                className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all"
                style={{ backgroundColor: STATUS_CONFIG.noshow.bg, color: STATUS_CONFIG.noshow.color, border: `2px solid ${STATUS_CONFIG.noshow.color}` }}>
                👻 No Show
              </button>
            </>
          )}
          {/* Today: manual no-show after 15 min */}
          {canNoShow && (
            <button onClick={() => onStatusChange(r.id, "noshow")}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all"
              style={{ backgroundColor: STATUS_CONFIG.noshow.bg, color: STATUS_CONFIG.noshow.color, border: `2px solid ${STATUS_CONFIG.noshow.color}` }}>
              👻 No Show {minsLate > 0 && `(${minsLate} min)`}
            </button>
          )}
        </div>
      )}
      {/* Unresolved past day indicator */}
      {r.unresolvedPastDay && !isToday && (
        <div className="mt-2 ml-0 sm:ml-[76px] p-1.5 rounded-lg text-[10px] font-medium" style={{ backgroundColor: "#FFF3E0", color: "#E6A817" }}>
          ⚠️ Rezervare nerezolvată din {formatDateShort(r.date)} — contactează clientul
        </div>
      )}
    </div>
  );
}

// ============================================================
// ANALYTICS / FORECAST
// ============================================================
function ResAnalytics({ reservations, tables, hours, settings }) {
  const [view, setView] = useState("week"); // day, week, month
  const [walkinPct, setWalkinPct] = useState(25);
  const [avgSpend, setAvgSpend] = useState(100);
  const [cancelPct, setCancelPct] = useState(10);
  const [customWalkin, setCustomWalkin] = useState("");
  const [customSpend, setCustomSpend] = useState("");
  const [customCancel, setCustomCancel] = useState("");

  const today = new Date();
  const todayStr = toDateStr(today);

  const totalSeats = [...(tables.interior || []), ...(tables.terrace || [])].filter(Boolean).filter((t) => t.active).reduce((s, t) => s + t.seats, 0);

  // Generate forecast days
  const days = useMemo(() => {
    const count = view === "day" ? 1 : view === "week" ? 7 : 30;
    const result = [];
    for (let i = 0; i < count; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() + i);
      const ds = toDateStr(d);
      const dayRes = reservations.filter((r) => r.date === ds && !["cancelled","noshow"].includes(r.status));
      const reservedPeople = dayRes.reduce((s, r) => s + r.partySize, 0);
      const walkinExtra = Math.round(reservedPeople * (walkinPct / 100));
      const totalEstPeople = reservedPeople + walkinExtra;
      const afterCancels = Math.round(totalEstPeople * (1 - cancelPct / 100));
      const estRevenue = afterCancels * avgSpend;
      const capacity = getDailyCapacity(hours, ds, totalSeats, settings, tables);
      const occupancy = capacity > 0 ? Math.min((afterCancels / capacity) * 100, 100) : 0;
      const dayHours = normalizeDay(resolveHoursForDate(hours, ds));
      const isClosed = dayHours.closed || !dayHours.slots?.length;

      result.push({
        date: ds, dayName: d.toLocaleDateString("ro-RO", { weekday: "short" }),
        dayNum: d.getDate(), month: d.toLocaleDateString("ro-RO", { month: "short" }),
        reservations: dayRes.length, reservedPeople, walkinExtra,
        totalEstPeople, afterCancels, estRevenue, capacity, occupancy, isClosed,
      });
    }
    return result;
  }, [reservations, view, walkinPct, cancelPct, avgSpend, hours, tables, settings, todayStr]);

  const totals = useMemo(() => ({
    reservations: days.reduce((s, d) => s + d.reservations, 0),
    people: days.reduce((s, d) => s + d.afterCancels, 0),
    revenue: days.reduce((s, d) => s + d.estRevenue, 0),
    avgOcc: days.filter((d) => !d.isClosed).length > 0 ? days.filter((d) => !d.isClosed).reduce((s, d) => s + d.occupancy, 0) / days.filter((d) => !d.isClosed).length : 0,
  }), [days]);

  const TapOption = ({ options, value, onChange, custom, setCustom, suffix = "" }) => (
    <div className="flex gap-1.5 flex-wrap items-center">
      {options.map((opt) => (
        <button key={opt} onClick={() => { onChange(opt); setCustom(""); }}
          className="px-3 py-1.5 rounded-xl text-xs font-medium transition-all"
          style={{
            backgroundColor: value === opt && !custom ? "var(--olive)" : "var(--white)",
            color: value === opt && !custom ? "white" : "var(--charcoal)",
            border: value === opt && !custom ? "2px solid var(--olive-dark)" : "2px solid var(--cream-dark)",
          }}>
          {opt}{suffix}
        </button>
      ))}
      <input type="number" value={custom} onChange={(e) => { setCustom(e.target.value); if (e.target.value) onChange(parseFloat(e.target.value)); }}
        placeholder="Custom" className="w-20 px-2 py-1.5 rounded-xl border text-xs text-center"
        style={{ borderColor: custom ? "var(--olive)" : "var(--cream-dark)", backgroundColor: custom ? "#E8F0D8" : "var(--white)" }} />
    </div>
  );

  return (
    <div>
      {/* View toggle */}
      <div className="flex gap-2 mb-5">
        {[{ id: "day", label: "Azi" }, { id: "week", label: "Săptămâna" }, { id: "month", label: "Luna" }].map((v) => (
          <button key={v.id} onClick={() => setView(v.id)}
            className="px-4 py-2 rounded-xl text-sm font-bold transition"
            style={{
              backgroundColor: view === v.id ? "var(--olive)" : "var(--white)",
              color: view === v.id ? "white" : "var(--charcoal)",
              border: view === v.id ? "2px solid var(--olive-dark)" : "2px solid var(--cream-dark)",
              fontFamily: "var(--font-display)",
            }}>
            {v.label}
          </button>
        ))}
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <div className="p-4 rounded-2xl" style={{ backgroundColor: "var(--white)", border: "1px solid var(--cream-dark)" }}>
          <p className="text-2xl font-black" style={{ color: "var(--olive)", fontFamily: "var(--font-display)" }}>{totals.reservations}</p>
          <p className="text-xs" style={{ color: "var(--warm-gray)" }}>Rezervări</p>
        </div>
        <div className="p-4 rounded-2xl" style={{ backgroundColor: "var(--white)", border: "1px solid var(--cream-dark)" }}>
          <p className="text-2xl font-black" style={{ color: "var(--olive)", fontFamily: "var(--font-display)" }}>{totals.people}</p>
          <p className="text-xs" style={{ color: "var(--warm-gray)" }}>Persoane (est.)</p>
        </div>
        <div className="p-4 rounded-2xl" style={{ backgroundColor: "var(--white)", border: "1px solid var(--cream-dark)" }}>
          <p className="text-2xl font-black" style={{ color: "#B8860B", fontFamily: "var(--font-display)" }}>{totals.revenue.toLocaleString("ro-RO")} RON</p>
          <p className="text-xs" style={{ color: "var(--warm-gray)" }}>Venit estimat</p>
        </div>
        <div className="p-4 rounded-2xl" style={{ backgroundColor: "var(--white)", border: "1px solid var(--cream-dark)" }}>
          <p className="text-2xl font-black" style={{ color: totals.avgOcc > 80 ? "var(--error)" : totals.avgOcc > 50 ? "#E6A817" : "var(--olive)", fontFamily: "var(--font-display)" }}>{Math.round(totals.avgOcc)}%</p>
          <p className="text-xs" style={{ color: "var(--warm-gray)" }}>Ocupare medie</p>
        </div>
      </div>

      {/* Adjustable parameters */}
      <div className="p-4 rounded-2xl mb-5" style={{ backgroundColor: "var(--white)", border: "1px solid var(--cream-dark)" }}>
        <h4 className="font-bold text-sm mb-3" style={{ fontFamily: "var(--font-display)", color: "var(--olive)" }}>Parametri Prognoză</h4>
        <div className="space-y-3">
          <div>
            <label className="text-[10px] font-medium uppercase tracking-wider mb-1 block" style={{ color: "var(--warm-gray)" }}>Walk-ins (% din rezervări)</label>
            <TapOption options={[25, 50, 100]} value={walkinPct} onChange={setWalkinPct} custom={customWalkin} setCustom={setCustomWalkin} suffix="%" />
          </div>
          <div>
            <label className="text-[10px] font-medium uppercase tracking-wider mb-1 block" style={{ color: "var(--warm-gray)" }}>Cheltuială medie / persoană</label>
            <TapOption options={[100, 125, 150]} value={avgSpend} onChange={setAvgSpend} custom={customSpend} setCustom={setCustomSpend} suffix=" RON" />
          </div>
          <div>
            <label className="text-[10px] font-medium uppercase tracking-wider mb-1 block" style={{ color: "var(--warm-gray)" }}>Rată anulări estimată</label>
            <TapOption options={[10, 20, 30]} value={cancelPct} onChange={setCancelPct} custom={customCancel} setCustom={setCustomCancel} suffix="%" />
          </div>
        </div>
      </div>

      {/* Daily breakdown */}
      <div className="p-4 rounded-2xl" style={{ backgroundColor: "var(--white)", border: "1px solid var(--cream-dark)" }}>
        <h4 className="font-bold text-sm mb-3" style={{ fontFamily: "var(--font-display)", color: "var(--olive)" }}>Detalii pe zi</h4>
        <div className="space-y-1.5">
          {days.map((d) => {
            if (d.isClosed) return (
              <div key={d.date} className="flex items-center gap-3 p-2 rounded-xl opacity-40" style={{ backgroundColor: "var(--cream)" }}>
                <div className="text-center min-w-[44px]">
                  <p className="text-[10px] uppercase font-bold" style={{ color: "var(--warm-gray)" }}>{d.dayName}</p>
                  <p className="text-sm font-black" style={{ color: "var(--warm-gray)" }}>{d.dayNum}</p>
                </div>
                <span className="text-xs" style={{ color: "var(--warm-gray)" }}>Închis</span>
              </div>
            );
            const occColor = d.occupancy > 80 ? "var(--error)" : d.occupancy > 50 ? "#E6A817" : "var(--olive)";
            return (
              <div key={d.date} className="flex items-center gap-3 p-3 rounded-xl" style={{ backgroundColor: "var(--cream)" }}>
                <div className="text-center min-w-[44px]">
                  <p className="text-[10px] uppercase font-bold" style={{ color: "var(--warm-gray)" }}>{d.dayName}</p>
                  <p className="text-sm font-black" style={{ color: "var(--olive)", fontFamily: "var(--font-display)" }}>{d.dayNum}</p>
                </div>
                {/* Occupancy bar */}
                <div className="w-16 h-4 rounded-full overflow-hidden flex-shrink-0" style={{ backgroundColor: "var(--cream-dark)" }}>
                  <div className="h-full rounded-full" style={{ width: `${d.occupancy}%`, backgroundColor: occColor }} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 text-xs">
                    <span><strong>{d.reservations}</strong> rez</span>
                    <span><strong>{d.reservedPeople}</strong> pers</span>
                    <span style={{ color: "#1565C0" }}>+<strong>{d.walkinExtra}</strong> walk-in</span>
                    <span style={{ color: "var(--error)" }}>−<strong>{Math.round(d.totalEstPeople - d.afterCancels)}</strong> anulări</span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold" style={{ color: "#B8860B" }}>{d.estRevenue.toLocaleString("ro-RO")} RON</p>
                  <p className="text-[10px]" style={{ color: occColor }}>{Math.round(d.occupancy)}% ocupare</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function ResList({ reservations, updateReservations, tables, hours, settings, showToast }) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [confirmAction, setConfirmAction] = useState(null);

  const today = toDateStr(new Date());
  const allTables = [...(tables?.interior || []), ...(tables?.terrace || [])].filter(Boolean);
  const sourceLabels = { website: "🌐 Site", phone: "📞 Telefon", email: "📧 Email", walkin: "🚶 Walk-in" };

  const affectedRes = reservations.filter((r) => r.programAffected && !["cancelled", "completed", "noshow"].includes(r.status));
  const searchFilter = (r) => !search || r.name?.toLowerCase().includes(search.toLowerCase()) || r.phone?.includes(search) || r.email?.toLowerCase().includes(search.toLowerCase());

  const isPastView = filter === "past";
  const isAffectedView = filter === "affected";

  const futureRes = reservations
    .filter((r) => ["pending", "confirmed"].includes(r.status))
    .filter(searchFilter);

  const pastRes = reservations
    .filter((r) => ["completed", "arrived", "cancelled", "noshow"].includes(r.status) || (["pending", "confirmed"].includes(r.status) && r.date < today))
    .filter(searchFilter)
    .sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`));

  const active = futureRes
    .filter((r) => filter === "all" || filter === "pending" ? r.status !== "cancelled" : r.status === filter)
    .filter((r) => filter === "pending" ? r.status === "pending" : filter === "confirmed" ? r.status === "confirmed" : true)
    .sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`));

  const resolveAffected = (id, action) => {
    updateReservations(reservations.map((r) => r.id === id ? { ...r, status: action, programAffected: false } : r));
    showToast(action === "cancelled" ? "Rezervare anulată!" : "Rezervare actualizată!");
  };

  const [moveRes, setMoveRes] = useState(null); // { id, name, partySize, date, time, zone }
  const [moveDate, setMoveDate] = useState("");
  const [moveTime, setMoveTime] = useState("");
  const [moveSlots, setMoveSlots] = useState([]);

  useEffect(() => {
    if (!moveRes || !moveDate) { setMoveSlots([]); return; }
    const todayStr = toDateStr(new Date());
    if (moveDate < todayStr) { setMoveSlots([]); return; }
    const slots = getAvailableSlots(moveDate, hours, settings, reservations, tables);
    let available = slots.filter((slot) => hasAvailability(moveDate, slot, moveRes.partySize, "any", tables, reservations, settings));
    if (moveDate === todayStr) {
      const nowMin = new Date().getHours() * 60 + new Date().getMinutes();
      available = available.filter((s) => timeToMin(s) >= nowMin);
    }
    setMoveSlots(available);
  }, [moveDate, moveRes]);

  const handleMove = () => {
    if (!moveRes || !moveDate || !moveTime) return;
    const avail = getAvailableTablesForSlot(moveDate, moveTime, moveRes.partySize, "any", tables, reservations, settings);
    if (avail.length === 0) { showToast("Nicio masă disponibilă la ora selectată!", "error"); return; }
    const table = avail[0];
    updateReservations(reservations.map((r) => r.id === moveRes.id ? {
      ...r, date: moveDate, time: moveTime,
      tableId: table.combined ? table.tableIds[0] : table.id,
      tableIds: table.tableIds || [table.id],
      tableName: table.name,
      zone: table.zone,
      programAffected: false,
    } : r));
    setMoveRes(null); setMoveDate(""); setMoveTime("");
    showToast("Rezervare mutată!");
  };

  const requestChange = (id, newStatus) => {
    const labels = { pending: "pune în așteptare", confirmed: "confirma", cancelled: "anula" };
    setConfirmAction({ id, action: newStatus, label: labels[newStatus] || newStatus });
  };

  const executeChange = () => {
    if (!confirmAction) return;
    updateReservations(reservations.map((r) => (r.id === confirmAction.id ? { ...r, status: confirmAction.action } : r)));
    showToast(confirmAction.action === "cancelled" ? "Rezervare anulată!" : "Status actualizat!");
    setConfirmAction(null);
  };

  // Group by date
  const grouped = {};
  active.forEach((r) => {
    if (!grouped[r.date]) grouped[r.date] = [];
    grouped[r.date].push(r);
  });
  const dates = Object.keys(grouped).sort();

  return (
    <div>
      <Modal isOpen={!!confirmAction} onClose={() => setConfirmAction(null)} title="Confirmare">
        <p className="text-sm mb-4">Ești sigur că vrei să <strong>{confirmAction?.label}</strong> această rezervare?</p>
        <div className="flex justify-end gap-2">
          <Btn variant="ghost" size="sm" onClick={() => setConfirmAction(null)}>Nu</Btn>
          <Btn size="sm" variant={confirmAction?.action === "cancelled" ? "danger" : "primary"} onClick={executeChange}>Da, {confirmAction?.label}</Btn>
        </div>
      </Modal>

      {/* Move Reservation Modal */}
      <Modal isOpen={!!moveRes} onClose={() => setMoveRes(null)} title={`Mută Rezervare — ${moveRes?.name}`}>
        {moveRes && (
          <div>
            <div className="p-3 rounded-xl mb-4" style={{ backgroundColor: "var(--cream)" }}>
              <p className="text-xs" style={{ color: "var(--warm-gray)" }}>
                Rezervare curentă: <strong>{formatDateShort(moveRes.date)}</strong> la <strong>{moveRes.time}</strong> · {moveRes.partySize} persoane
              </p>
            </div>

            <Input label="Data nouă" type="date" value={moveDate} min={toDateStr(new Date())}
              max={toDateStr(new Date(Date.now() + 30 * 86400000))}
              onChange={(e) => { setMoveDate(e.target.value); setMoveTime(""); }} />

            {moveDate && (
              <div className="mb-3">
                <label className="text-[10px] font-medium uppercase tracking-wider mb-1.5 block" style={{ color: "var(--warm-gray)" }}>Oră disponibilă</label>
                {moveSlots.length === 0 ? (
                  <p className="text-xs p-3 rounded-xl text-center" style={{ backgroundColor: "#FDE8E0", color: "var(--error)" }}>
                    Nicio disponibilitate pe {formatDate(moveDate)} pentru {moveRes.partySize} persoane.
                  </p>
                ) : (
                  <div className="flex gap-1.5 flex-wrap">
                    {moveSlots.map((s) => (
                      <button key={s} onClick={() => setMoveTime(s)}
                        className="px-3 py-1.5 rounded-xl text-xs font-medium transition-all"
                        style={{
                          backgroundColor: moveTime === s ? "#1565C0" : "var(--white)",
                          color: moveTime === s ? "white" : "var(--charcoal)",
                          border: moveTime === s ? "2px solid #0D47A1" : "2px solid var(--cream-dark)",
                        }}>
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="flex justify-end gap-2 mt-4">
              <Btn variant="ghost" onClick={() => setMoveRes(null)}>Anulează</Btn>
              <Btn disabled={!moveDate || !moveTime} onClick={handleMove}
                style={{ opacity: (!moveDate || !moveTime) ? 0.5 : 1, backgroundColor: "#1565C0", color: "white" }}>
                <Calendar size={13} /> Mută rezervarea
              </Btn>
            </div>
          </div>
        )}
      </Modal>

      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="flex-1 relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--warm-gray)" }} />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Caută după nume, telefon, email..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border text-sm" style={{ borderColor: "var(--cream-dark)", backgroundColor: "var(--white)" }} />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {[
            { id: "all", label: "Toate" },
            { id: "pending", label: "⏳ Pending" },
            { id: "confirmed", label: "✓ Confirmate" },
            ...(affectedRes.length > 0 ? [{ id: "affected", label: `⚠️ Afectate (${affectedRes.length})` }] : []),
            { id: "past", label: "📋 Istoric" },
          ].map((f) => (
            <button key={f.id} onClick={() => setFilter(f.id)} className="px-3 py-1.5 rounded-xl text-xs font-medium transition"
              style={{
                backgroundColor: filter === f.id ? (f.id === "past" ? "var(--charcoal)" : f.id === "affected" ? "var(--error)" : "var(--olive)") : f.id === "affected" ? "#FDE8E0" : "var(--cream)",
                color: filter === f.id ? "white" : f.id === "affected" ? "var(--error)" : "var(--charcoal)",
                border: f.id === "affected" && filter !== f.id ? "2px solid var(--error)" : "none",
              }}>
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Affected Banner - always visible when there are affected reservations */}
      {affectedRes.length > 0 && filter !== "affected" && (
        <div className="mb-4 p-3 rounded-xl flex items-center justify-between" style={{ backgroundColor: "#FFF3E0", border: "2px solid #E6A817" }}>
          <div>
            <p className="text-sm font-bold" style={{ color: "#E6A817" }}>⚠️ {affectedRes.length} rezervări afectate de schimbarea programului</p>
            <p className="text-xs" style={{ color: "var(--warm-gray)" }}>Trebuie rezolvate — contactați clienții pentru anulare sau mutare.</p>
          </div>
          <button onClick={() => setFilter("affected")} className="px-3 py-1.5 rounded-xl text-xs font-bold" style={{ backgroundColor: "var(--error)", color: "white" }}>
            Vezi lista
          </button>
        </div>
      )}

      {/* AFFECTED VIEW */}
      {isAffectedView && (
        <div className="space-y-2">
          {affectedRes.length === 0 ? (
            <p className="text-center py-8 text-sm" style={{ color: "var(--warm-gray)" }}>Nicio rezervare afectată. Totul e rezolvat!</p>
          ) : affectedRes.sort((a, b) => `${a.date}${a.time}`.localeCompare(`${b.date}${b.time}`)).map((r) => {
            const tableData = allTables.find((t) => t.id === r.tableId);
            return (
              <div key={r.id} className="p-4 rounded-2xl" style={{ backgroundColor: "var(--white)", border: "2px solid var(--error)" }}>
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 text-center px-2 py-1 rounded-xl" style={{ backgroundColor: "#FDE8E0", minWidth: 64 }}>
                    <p className="text-[10px] font-medium" style={{ color: "var(--warm-gray)" }}>{formatDateShort(r.date)}</p>
                    <p className="text-lg font-black" style={{ fontFamily: "var(--font-display)", color: "var(--error)" }}>{r.time}</p>
                    <p className="text-[10px]" style={{ color: "var(--warm-gray)" }}>{r.partySize} pers</p>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-base">{r.name}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full font-bold" style={{ backgroundColor: "#FDE8E0", color: "var(--error)" }}>⚠️ Afectată</span>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs" style={{ color: "var(--warm-gray)" }}>
                      {r.phone && <span>📞 {r.phone}</span>}
                      {r.email && <span>📧 {r.email}</span>}
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-xs" style={{ color: "var(--warm-gray)" }}>
                      <span>{r.tableName}</span>
                      <span>{r.zone === "interior" ? "Interior" : "Terasă"}</span>
                      <span>{sourceLabels[r.source] || r.source}</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1.5 flex-shrink-0">
                    <button onClick={() => { setMoveRes({ id: r.id, name: r.name, partySize: r.partySize, date: r.date, time: r.time, zone: r.zone }); setMoveDate(""); setMoveTime(""); }}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold"
                      style={{ backgroundColor: "#E3F2FD", color: "#1565C0", border: "2px solid #1565C0" }}>
                      <Calendar size={13} /> Mută
                    </button>
                    <button onClick={() => resolveAffected(r.id, "cancelled")}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium"
                      style={{ backgroundColor: "#FDE8E0", color: "var(--error)" }}>
                      <XCircle size={13} /> Anulează
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* FUTURE VIEW */}
      {!isPastView && !isAffectedView && (
        <>
          {dates.map((date) => {
            const isToday = date === today;
            const isPast = date < today;
            return (
              <div key={date} className="mb-5">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-bold text-sm" style={{ fontFamily: "var(--font-display)", color: isPast ? "var(--warm-gray)" : "var(--olive)" }}>
                    {isToday ? "Azi" : formatDate(date)}
                  </h3>
                  <span className="text-[10px] px-2 py-0.5 rounded-full" style={{ backgroundColor: "var(--cream)", color: "var(--warm-gray)" }}>
                    {grouped[date].length} rezervări
                  </span>
                </div>
                <div className="space-y-2">
                  {grouped[date].map((r) => {
                    const tableData = allTables.find((t) => t.id === r.tableId);
                    const isPending = r.status === "pending";
                    return (
                      <div key={r.id} className="p-4 rounded-2xl" style={{
                        backgroundColor: "var(--white)",
                        border: isPending ? "2px solid #E6A817" : "1px solid var(--cream-dark)",
                      }}>
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 text-center px-2 py-1 rounded-xl" style={{ backgroundColor: isPending ? "#FFF3E0" : "#E8F0D8", minWidth: 64 }}>
                            <p className="text-lg font-black" style={{ fontFamily: "var(--font-display)", color: isPending ? "#E6A817" : "var(--olive)" }}>{r.time}</p>
                            <p className="text-[10px] font-medium" style={{ color: "var(--warm-gray)" }}>{r.partySize} pers</p>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-bold text-base">{r.name}</span>
                              <ClientBadge reservations={reservations} phone={r.phone} email={r.email} compact />
                              <span className="text-[10px] px-2 py-0.5 rounded-full" style={{ backgroundColor: "var(--cream)", color: "var(--warm-gray)" }}>
                                {sourceLabels[r.source] || r.source}
                              </span>
                            </div>
                            <div className="flex items-center gap-3 mt-1 text-xs" style={{ color: "var(--warm-gray)" }}>
                              {r.phone && <span>📞 {r.phone}</span>}
                              {r.email && <span>📧 {r.email}</span>}
                            </div>
                            <div className="flex items-center gap-2 mt-1 text-xs" style={{ color: "var(--warm-gray)" }}>
                              <TableIcon shape={tableData?.shape || "square"} seats={tableData?.seats || r.partySize} size={18} active />
                              <span>{r.tableName}</span>
                              <span>{r.zone === "interior" ? "Interior" : "Terasă"}</span>
                              {r.notes && <span>· {r.notes}</span>}
                            </div>
                          </div>
                          <div className="flex flex-col gap-1.5 flex-shrink-0">
                            {isPending ? (
                              <button onClick={() => requestChange(r.id, "confirmed")}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold transition"
                                style={{ backgroundColor: "#E8F0D8", color: "var(--olive)", border: "2px solid var(--olive)" }}>
                                <Check size={13} /> Confirmă
                              </button>
                            ) : (
                              <button onClick={() => requestChange(r.id, "pending")}
                                className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium transition"
                                style={{ backgroundColor: "var(--cream)", color: "var(--warm-gray)", border: "1px solid var(--cream-dark)" }}>
                                ⏳ Pending
                              </button>
                            )}
                            <button onClick={() => requestChange(r.id, "cancelled")}
                              className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium transition"
                              style={{ backgroundColor: "#FDE8E0", color: "var(--error)" }}>
                              <XCircle size={13} /> Anulează
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
          {active.length === 0 && <p className="text-center py-8 text-sm" style={{ color: "var(--warm-gray)" }}>Nicio rezervare activă.</p>}
        </>
      )}

      {/* PAST / HISTORY VIEW */}
      {isPastView && (() => {
        const pastGrouped = {};
        pastRes.forEach((r) => {
          if (!pastGrouped[r.date]) pastGrouped[r.date] = [];
          pastGrouped[r.date].push(r);
        });
        const pastDates = Object.keys(pastGrouped).sort((a, b) => b.localeCompare(a));
        return (
          <>
            {pastDates.map((date) => (
              <div key={date} className="mb-5">
                <div className="flex items-center gap-2 mb-2">
                  <h3 className="font-bold text-sm" style={{ fontFamily: "var(--font-display)", color: "var(--warm-gray)" }}>
                    {date === today ? "Azi" : formatDate(date)}
                  </h3>
                  <span className="text-[10px] px-2 py-0.5 rounded-full" style={{ backgroundColor: "var(--cream)", color: "var(--warm-gray)" }}>
                    {pastGrouped[date].length}
                  </span>
                </div>
                <div className="space-y-1.5">
                  {pastGrouped[date].map((r) => {
                    const isCancelled = r.status === "cancelled";
                    const isNoShow = r.status === "noshow";
                    const sc = isCancelled ? STATUS_CONFIG.cancelled : isNoShow ? STATUS_CONFIG.noshow : STATUS_CONFIG.completed;
                    return (
                      <div key={r.id} className="flex items-center gap-3 p-2.5 rounded-xl" style={{
                        backgroundColor: sc.bg,
                        opacity: (isCancelled || isNoShow) ? 0.6 : 0.8,
                      }}>
                        <div className="text-center min-w-[44px]">
                          <p className="text-xs font-bold" style={{ color: sc.color }}>{r.time}</p>
                        </div>
                        <span className="text-xs" style={{ color: sc.color }}>
                          {isCancelled ? "✕" : isNoShow ? "👻" : "👋"}
                        </span>
                        <div className="flex-1 min-w-0">
                          <span className="text-xs font-medium" style={{ textDecoration: (isCancelled || isNoShow) ? "line-through" : "none" }}>{r.name}</span>
                          <span className="text-[10px] ml-2" style={{ color: "var(--warm-gray)" }}>{r.partySize} pers · {r.tableName}</span>
                        </div>
                        {r.phone && <span className="text-[10px]" style={{ color: "var(--warm-gray)" }}>{r.phone}</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
            {pastDates.length === 0 && <p className="text-center py-8 text-sm" style={{ color: "var(--warm-gray)" }}>Niciun istoric.</p>}
          </>
        );
      })()}
    </div>
  );
}

// ============================================================
// HOURS MANAGER (with date-range overrides)
// ============================================================
// Data model:
// hours = { 
//   base: [...7 days default schedule],
//   overrides: [{ id, label, startDate, endDate (null=perpetual), schedule: [...7 days] }]
// }
// The system finds the active override for a date, or falls back to base.

// ============================================================
// CLIENTS PAGE
// ============================================================
function ResClients({ reservations, clientOverrides, updateClientOverrides, showToast }) {
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("honored");
  const [editingClient, setEditingClient] = useState(null);
  const [mergeMode, setMergeMode] = useState(false);
  const [mergeFirst, setMergeFirst] = useState(null);
  const [mergeConfirm, setMergeConfirm] = useState(null); // { a, b }

  const profiles = useMemo(() => buildClientProfiles(reservations, clientOverrides), [reservations, clientOverrides]);

  const filtered = profiles
    .filter((c) => {
      if (!search) return true;
      const s = search.toLowerCase();
      return c.name?.toLowerCase().includes(s) || c.phones.some((p) => p.includes(s)) || c.emails.some((e) => e.toLowerCase().includes(s));
    })
    .sort((a, b) => {
      if (sortBy === "honored") return b.honoredReservations - a.honoredReservations;
      if (sortBy === "total") return b.totalReservations - a.totalReservations;
      if (sortBy === "recent") return (b.lastVisit || "").localeCompare(a.lastVisit || "");
      return (a.name || "").localeCompare(b.name || "");
    });

  const totalClients = profiles.length;
  const newClients = profiles.filter((c) => c.tier === "new").length;
  const returningClients = profiles.filter((c) => c.tier === "returning").length;
  const topClients = profiles.filter((c) => c.tier === "top").length;

  const handleSaveClient = () => {
    if (!editingClient) return;
    const updated = {
      ...clientOverrides,
      [editingClient.key]: {
        name: editingClient.name,
        phones: (editingClient.phones || []).filter(Boolean),
        emails: (editingClient.emails || []).filter(Boolean),
        birthday: editingClient.birthday || "",
      },
    };
    updateClientOverrides(updated);
    setEditingClient(null);
    showToast("Profil client salvat!");
  };

  const handleClientClick = (c) => {
    if (mergeMode) {
      if (!mergeFirst) {
        setMergeFirst(c);
      } else if (mergeFirst.key !== c.key) {
        setMergeConfirm({ a: mergeFirst, b: c });
        setMergeFirst(null);
      }
    } else {
      setEditingClient({
        key: c.key, name: c.name,
        phones: c.phones.length > 0 ? [...c.phones] : [""],
        emails: c.emails.length > 0 ? [...c.emails] : [""],
        birthday: c.birthday || "",
      });
    }
  };

  const handleMerge = () => {
    if (!mergeConfirm) return;
    const existing = clientOverrides.__merges || [];
    const updated = { ...clientOverrides, __merges: [...existing, [mergeConfirm.a.key, mergeConfirm.b.key]] };
    // Merge override data: keep name from the one with more reservations
    const primary = mergeConfirm.a.totalReservations >= mergeConfirm.b.totalReservations ? mergeConfirm.a : mergeConfirm.b;
    updated[mergeConfirm.a.key] = { name: primary.name, phones: [...new Set([...mergeConfirm.a.phones, ...mergeConfirm.b.phones])].slice(0, 3), emails: [...new Set([...mergeConfirm.a.emails, ...mergeConfirm.b.emails])].slice(0, 3), birthday: mergeConfirm.a.birthday || mergeConfirm.b.birthday || "" };
    updateClientOverrides(updated);
    setMergeConfirm(null);
    setMergeMode(false);
    showToast("Conturi unificate!");
  };

  return (
    <div>
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {[
          { label: "Total Clienți", value: totalClients, color: "var(--olive)" },
          { label: "🆕 Noi", value: newClients, color: "#8A8475" },
          { label: "↻ Recurenți", value: returningClients, color: "var(--olive)" },
          { label: "⭐ Top 10%", value: topClients, color: "#B8860B" },
        ].map((s, i) => (
          <div key={i} className="p-3 rounded-2xl" style={{ backgroundColor: "var(--white)", border: "1px solid var(--cream-dark)" }}>
            <p className="text-xl font-bold" style={{ color: s.color, fontFamily: "var(--font-display)" }}>{s.value}</p>
            <p className="text-xs" style={{ color: "var(--warm-gray)" }}>{s.label}</p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="flex-1 relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--warm-gray)" }} />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Caută după nume, telefon, email..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border text-sm" style={{ borderColor: "var(--cream-dark)", backgroundColor: "var(--white)" }} />
        </div>
        <div className="flex gap-1.5">
          {[{ id: "honored", label: "Onorate" }, { id: "total", label: "Total" }, { id: "recent", label: "Recenți" }, { id: "name", label: "Nume" }].map((s) => (
            <button key={s.id} onClick={() => setSortBy(s.id)} className="px-2.5 py-1.5 rounded-lg text-xs font-medium transition"
              style={{ backgroundColor: sortBy === s.id ? "var(--olive)" : "var(--cream)", color: sortBy === s.id ? "white" : "var(--charcoal)" }}>
              {s.label}
            </button>
          ))}
          <Btn size="sm" variant={mergeMode ? "primary" : "secondary"} onClick={() => { setMergeMode(!mergeMode); setMergeFirst(null); }}>
            {mergeMode ? <><Check size={12} /> Gata</> : <><Users size={12} /> Merge</>}
          </Btn>
        </div>
      </div>

      {mergeMode && (
        <div className="mb-3 p-2 rounded-lg text-xs" style={{ backgroundColor: "#E8F0D8", color: "var(--olive)" }}>
          {mergeFirst ? `Click pe al doilea client pentru a unifica cu "${mergeFirst.name}"` : "Click pe primul client, apoi pe al doilea pentru a le unifica conturile."}
        </div>
      )}

      {/* Client List */}
      <div className="space-y-2">
        {filtered.map((c) => (
          <div key={c.key} className="p-4 rounded-2xl cursor-pointer transition hover:shadow-sm"
            style={{
              backgroundColor: mergeFirst?.key === c.key ? "#E8F0D8" : "var(--white)",
              border: mergeFirst?.key === c.key ? "2px solid var(--olive)" : "1px solid var(--cream-dark)"
            }}
            onClick={() => handleClientClick(c)}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold" style={{ backgroundColor: c.tierBg, color: c.tierColor }}>
                  {(c.name || "?").charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm">{c.name || "Necunoscut"}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded-full font-medium" style={{ backgroundColor: c.tierBg, color: c.tierColor }}>
                      {c.tier === "top" ? "⭐ " : c.tier === "returning" ? "↻ " : "🆕 "}{c.tierLabel}
                    </span>
                    {c.birthday && <span className="text-[10px]" style={{ color: "var(--warm-gray)" }}>🎂 {formatDateShort(c.birthday)}</span>}
                  </div>
                  <div className="flex items-center gap-3 text-[11px] flex-wrap" style={{ color: "var(--warm-gray)" }}>
                    {c.phones.map((p, i) => <span key={i}>📞 {p}</span>)}
                    {c.emails.map((e, i) => <span key={i}>📧 {e}</span>)}
                  </div>
                </div>
              </div>
              {!mergeMode && (
                <button onClick={(e) => { e.stopPropagation(); handleClientClick(c); }}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium"
                  style={{ backgroundColor: "var(--cream)", color: "var(--olive)" }}>
                  <Edit3 size={12} /> Editează
                </button>
              )}
            </div>
            <div className="flex gap-4 text-xs ml-11 flex-wrap">
              <div><span className="font-bold" style={{ color: "var(--olive)" }}>{c.honoredReservations}</span> onorate</div>
              <div><span className="font-bold">{c.totalReservations}</span> total</div>
              <div><span className="font-bold" style={{ color: c.cancelledReservations > 0 ? "var(--error)" : "var(--charcoal)" }}>{c.cancelledReservations}</span> anulate</div>
              <div><span className="font-bold" style={{ color: c.honorRate >= 80 ? "var(--olive)" : c.honorRate >= 50 ? "#E6A817" : c.pastReservations > 0 ? "var(--error)" : "var(--warm-gray)" }}>{c.honorRate}%</span> rată</div>
              <div style={{ color: "var(--warm-gray)" }}>Prima: {formatDateShort(c.firstVisit)}</div>
              <div style={{ color: "var(--warm-gray)" }}>Ultima: {formatDateShort(c.lastVisit)}</div>
            </div>
            <div className="ml-11 mt-2 w-32 h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: "var(--cream)" }}>
              <div className="h-full rounded-full" style={{ width: `${c.honorRate}%`, backgroundColor: c.honorRate >= 80 ? "var(--olive)" : c.honorRate >= 50 ? "#E6A817" : c.pastReservations > 0 ? "var(--error)" : "var(--cream-dark)" }} />
            </div>
          </div>
        ))}
        {filtered.length === 0 && <p className="text-center py-8 text-sm" style={{ color: "var(--warm-gray)" }}>Niciun client găsit.</p>}
      </div>

      {/* Edit Client Modal - multi phone/email */}
      <Modal isOpen={!!editingClient} onClose={() => setEditingClient(null)} title="Editează Profil Client" wide>
        {editingClient && (
          <div>
            <Input label="Nume" value={editingClient.name || ""} onChange={(e) => setEditingClient({ ...editingClient, name: e.target.value })} />

            <div className="mb-3">
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--charcoal)" }}>Telefoane (max 3)</label>
              {(editingClient.phones || [""]).map((p, i) => (
                <div key={i} className="flex items-center gap-2 mb-1">
                  <input type="tel" value={p} onChange={(e) => { const ph = [...editingClient.phones]; ph[i] = e.target.value; setEditingClient({ ...editingClient, phones: ph }); }}
                    className="flex-1 px-3 py-2 rounded-xl border text-sm" style={{ borderColor: "var(--cream-dark)", backgroundColor: "var(--cream)" }} placeholder="+40 7xx xxx xxx" />
                  {editingClient.phones.length > 1 && (
                    <button onClick={() => { const ph = editingClient.phones.filter((_, j) => j !== i); setEditingClient({ ...editingClient, phones: ph }); }}
                      className="p-1.5 rounded-lg hover:bg-red-50" style={{ color: "var(--error)" }}><Trash2 size={14} /></button>
                  )}
                </div>
              ))}
              {(editingClient.phones?.length || 0) < 3 && (
                <button onClick={() => setEditingClient({ ...editingClient, phones: [...(editingClient.phones || []), ""] })}
                  className="flex items-center gap-1 text-xs font-medium mt-1 px-2 py-1 rounded-lg" style={{ color: "var(--olive)", border: "1px dashed var(--olive-light)" }}>
                  <Plus size={12} /> Telefon
                </button>
              )}
            </div>

            <div className="mb-3">
              <label className="block text-sm font-medium mb-1" style={{ color: "var(--charcoal)" }}>Email-uri (max 3)</label>
              {(editingClient.emails || [""]).map((e, i) => (
                <div key={i} className="flex items-center gap-2 mb-1">
                  <input type="email" value={e} onChange={(ev) => { const em = [...editingClient.emails]; em[i] = ev.target.value; setEditingClient({ ...editingClient, emails: em }); }}
                    className="flex-1 px-3 py-2 rounded-xl border text-sm" style={{ borderColor: "var(--cream-dark)", backgroundColor: "var(--cream)" }} placeholder="email@exemplu.ro" />
                  {editingClient.emails.length > 1 && (
                    <button onClick={() => { const em = editingClient.emails.filter((_, j) => j !== i); setEditingClient({ ...editingClient, emails: em }); }}
                      className="p-1.5 rounded-lg hover:bg-red-50" style={{ color: "var(--error)" }}><Trash2 size={14} /></button>
                  )}
                </div>
              ))}
              {(editingClient.emails?.length || 0) < 3 && (
                <button onClick={() => setEditingClient({ ...editingClient, emails: [...(editingClient.emails || []), ""] })}
                  className="flex items-center gap-1 text-xs font-medium mt-1 px-2 py-1 rounded-lg" style={{ color: "var(--olive)", border: "1px dashed var(--olive-light)" }}>
                  <Plus size={12} /> Email
                </button>
              )}
            </div>

            <Input label="Data de naștere (opțional)" type="date" value={editingClient.birthday || ""} onChange={(e) => setEditingClient({ ...editingClient, birthday: e.target.value })} />

            <div className="flex justify-end gap-2 mt-4">
              <Btn variant="ghost" onClick={() => setEditingClient(null)}>Anulează</Btn>
              <Btn onClick={handleSaveClient}><Save size={13} /> Salvează</Btn>
            </div>
          </div>
        )}
      </Modal>

      {/* Merge Confirmation */}
      <Modal isOpen={!!mergeConfirm} onClose={() => setMergeConfirm(null)} title="Unifică Conturi">
        {mergeConfirm && (
          <div>
            <p className="text-sm mb-4">Vrei să unifici aceste două conturi? Toate rezervările și statisticile se vor combina.</p>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {[mergeConfirm.a, mergeConfirm.b].map((c, i) => (
                <div key={i} className="p-3 rounded-xl text-center" style={{ backgroundColor: "var(--cream)" }}>
                  <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold mx-auto mb-1" style={{ backgroundColor: c.tierBg, color: c.tierColor }}>
                    {(c.name || "?").charAt(0).toUpperCase()}
                  </div>
                  <p className="font-medium text-sm">{c.name}</p>
                  <p className="text-[10px]" style={{ color: "var(--warm-gray)" }}>{c.totalReservations} rezervări</p>
                </div>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <Btn variant="ghost" onClick={() => setMergeConfirm(null)}>Anulează</Btn>
              <Btn onClick={handleMerge}><Users size={13} /> Unifică</Btn>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

function ResHoursManager({ hours, updateHours, reservations = [], updateReservations, showToast }) {
  const normalized = useMemo(() => {
    if (Array.isArray(hours)) return { base: hours.map(normalizeDay), overrides: [] };
    if (!hours.base) return { base: DEFAULT_HOURS, overrides: [] };
    return { ...hours, base: hours.base.map(normalizeDay), overrides: (hours.overrides || []).map((ov) => ({ ...ov, schedule: ov.schedule.map(normalizeDay) })) };
  }, [hours]);

  const [local, setLocal] = useState(normalized);
  const [editingOverride, setEditingOverride] = useState(null);
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [conflictWarning, setConflictWarning] = useState(null);
  const [saveStatus, setSaveStatus] = useState(null); // null, "saving", "saved", "conflict"
  const [baseChanged, setBaseChanged] = useState(false);

  useEffect(() => { setLocal(normalized); }, [normalized]);

  // Auto-save base schedule with 1.5s debounce
  useEffect(() => {
    if (!baseChanged) return;
    setSaveStatus("saving");
    const timer = setTimeout(() => {
      // Validate overlaps first
      for (let i = 0; i < local.base.length; i++) {
        const day = normalizeDay(local.base[i]);
        if (!day.closed && day.slots?.length > 1) {
          const check = validateSlotsNoOverlap(day.slots);
          if (!check.valid) { setSaveStatus(null); setBaseChanged(false); return; }
        }
      }
      const conflicts = findConflicts(local);
      if (conflicts.length > 0) {
        setSaveStatus("conflict");
        setBaseChanged(false);
      } else {
        // Auto-resolve previously affected + save
        autoResolveAndSave(local, () => {
          updateHours(local);
          setSaveStatus("saved");
          setBaseChanged(false);
          setTimeout(() => setSaveStatus(null), 2000);
        });
      }
    }, 1500);
    return () => clearTimeout(timer);
  }, [baseChanged, local.base]);

  // Find reservations that WERE OK in current saved hours but are NOT OK in new hours
  const fitsInSchedule = (r, hoursData) => {
    const dayIdx = getDayIndex(r.date);
    let daySchedule;
    const ovs = hoursData.overrides || [];
    let foundOv = false;
    for (let i = ovs.length - 1; i >= 0; i--) {
      const ovEnd = ovs[i].endDate || ovs[i].startDate; // empty endDate = single day
      if (r.date >= ovs[i].startDate && r.date <= ovEnd) {
        daySchedule = normalizeDay(ovs[i].schedule[dayIdx]);
        foundOv = true;
        break;
      }
    }
    if (!foundOv) daySchedule = normalizeDay(hoursData.base[dayIdx]);
    if (!daySchedule || daySchedule.closed) return false;
    const resMin = timeToMin(r.time);
    const resEnd = getReservationEndMin(resMin, r.duration || 90);
    return daySchedule.slots?.some((s) => resMin >= timeToMin(s.open) && resEnd <= timeToMin(s.close)) || false;
  };

  const findConflicts = (newHoursData) => {
    const todayStr = toDateStr(new Date());
    const futureRes = reservations.filter((r) => r.date >= todayStr && !["cancelled", "completed", "noshow"].includes(r.status));
    const conflicts = [];
    futureRes.forEach((r) => {
      const fitsOld = fitsInSchedule(r, normalized); // fits in CURRENT saved hours
      const fitsNew = fitsInSchedule(r, newHoursData); // fits in NEW hours
      // Only a conflict if it WAS fine but NOW isn't
      if (fitsOld && !fitsNew) {
        const dayIdx = getDayIndex(r.date);
        let newDaySchedule;
        const ovs = newHoursData.overrides || [];
        let foundOv = false;
        for (let i = ovs.length - 1; i >= 0; i--) {
          const ovEnd = ovs[i].endDate || ovs[i].startDate;
          if (r.date >= ovs[i].startDate && r.date <= ovEnd) {
            newDaySchedule = normalizeDay(ovs[i].schedule[dayIdx]);
            foundOv = true;
            break;
          }
        }
        if (!foundOv) newDaySchedule = normalizeDay(newHoursData.base[dayIdx]);
        const reason = (!newDaySchedule || newDaySchedule.closed) ? "Ziua devine închisă" : "Ora nu mai e în program";
        conflicts.push({ ...r, reason });
      }
    });
    return conflicts;
  };

  // Auto-resolve: clear programAffected flag on reservations that now fit in the new schedule
  const autoResolveAndSave = (newHoursData, afterSave) => {
    const todayStr = toDateStr(new Date());
    const updated = reservations.map((r) => {
      if (!r.programAffected) return r;
      if (r.date < todayStr || ["cancelled", "completed", "noshow"].includes(r.status)) return { ...r, programAffected: false };
      // Check if reservation now fits in the new schedule
      if (fitsInSchedule(r, newHoursData)) return { ...r, programAffected: false };
      return r;
    });
    if (updateReservations) updateReservations(updated);
    if (afterSave) afterSave();
  };

  const handleSaveBase = () => {
    for (let i = 0; i < local.base.length; i++) {
      const day = normalizeDay(local.base[i]);
      if (!day.closed && day.slots?.length > 1) {
        const check = validateSlotsNoOverlap(day.slots);
        if (!check.valid) { showToast(`${DAYS[i]}: ${check.msg}`, "error"); return; }
      }
    }
    const conflicts = findConflicts(local);
    if (conflicts.length > 0) {
      setConflictWarning({ conflicts, onConfirm: () => {
        const affectedIds = new Set(conflicts.map((c) => c.id));
        if (updateReservations) {
          // Mark new conflicts + auto-resolve old ones that now fit
          const todayStr = toDateStr(new Date());
          updateReservations(reservations.map((r) => {
            if (affectedIds.has(r.id)) return { ...r, programAffected: true };
            if (r.programAffected && fitsInSchedule(r, local)) return { ...r, programAffected: false };
            return r;
          }));
        }
        updateHours(local); showToast("Program salvat!"); setConflictWarning(null);
      }});
    } else {
      // No new conflicts — but auto-resolve any previously affected
      autoResolveAndSave(local, () => { updateHours(local); showToast("Program salvat!"); });
    }
  };

  const handleSaveOverride = (override, skipConflictModal = false) => {
    for (let i = 0; i < override.schedule.length; i++) {
      const day = normalizeDay(override.schedule[i]);
      if (!day.closed && day.slots?.length > 1) {
        const check = validateSlotsNoOverlap(day.slots);
        if (!check.valid) { showToast(`${DAYS[i]}: ${check.msg}`, "error"); return; }
      }
    }
    let overrides;
    if (local.overrides.find((o) => o.id === override.id)) {
      overrides = local.overrides.map((o) => (o.id === override.id ? override : o));
    } else {
      overrides = [...local.overrides, { ...override, id: generateId() }];
    }
    const updated = { ...local, overrides };
    const conflicts = findConflicts(updated);

    const doSave = () => {
      if (conflicts.length > 0) {
        const affectedIds = new Set(conflicts.map((c) => c.id));
        if (updateReservations) {
          updateReservations(reservations.map((r) => {
            if (affectedIds.has(r.id)) return { ...r, programAffected: true };
            if (r.programAffected && fitsInSchedule(r, updated)) return { ...r, programAffected: false };
            return r;
          }));
        }
      } else {
        // Auto-resolve previously affected
        const todayStr = toDateStr(new Date());
        if (updateReservations) {
          updateReservations(reservations.map((r) => {
            if (!r.programAffected) return r;
            if (r.date < todayStr || ["cancelled", "completed", "noshow"].includes(r.status)) return { ...r, programAffected: false };
            if (fitsInSchedule(r, updated)) return { ...r, programAffected: false };
            return r;
          }));
        }
      }
      setLocal(updated); updateHours(updated);
      setShowOverrideModal(false); setEditingOverride(null);
      showToast(conflicts.length > 0 ? `Excepție salvată! ${conflicts.length} rezervări afectate.` : "Excepție salvată!");
      setConflictWarning(null);
    };

    // If the form already shows conflicts (yellow button), save directly
    if (skipConflictModal || conflicts.length === 0) {
      doSave();
    } else {
      setConflictWarning({ conflicts, onConfirm: doSave });
    }
  };

  const handleDeleteConfirmed = () => {
    if (!deleteConfirmId) return;
    const updated = { ...local, overrides: local.overrides.filter((o) => o.id !== deleteConfirmId) };
    setLocal(updated);
    updateHours(updated);
    setDeleteConfirmId(null);
    showToast("Excepție ștearsă!");
  };

  const updateBaseDay = (i, updates) => {
    const base = [...local.base];
    base[i] = { ...normalizeDay(base[i]), ...updates };
    setLocal({ ...local, base });
    setBaseChanged(true);
    setSaveStatus("saving");
  };

  const addBaseSlot = (i) => {
    const day = normalizeDay(local.base[i]);
    if ((day.slots?.length || 0) >= 3) return;
    updateBaseDay(i, { slots: [...(day.slots || []), { open: "12:00", close: "15:00" }] });
  };

  const removeBaseSlot = (i, si) => {
    const day = normalizeDay(local.base[i]);
    updateBaseDay(i, { slots: day.slots.filter((_, idx) => idx !== si) });
  };

  const updateBaseSlot = (i, si, field, value) => {
    const day = normalizeDay(local.base[i]);
    const slots = [...day.slots];
    slots[si] = { ...slots[si], [field]: value };
    updateBaseDay(i, { slots });
  };

  return (
    <div>
      {/* Base Schedule */}
      <div className="mb-8 p-4 rounded-2xl transition-all" style={{
        border: saveStatus === "conflict" ? "3px solid var(--error)" : "1px solid transparent",
        backgroundColor: saveStatus === "conflict" ? "#FDE8E020" : "transparent",
      }}>
        <h3 className="font-bold mb-1 text-sm" style={{ fontFamily: "var(--font-display)", color: "var(--olive)" }}>Program Standard</h3>
        <p className="text-xs mb-4" style={{ color: "var(--warm-gray)" }}>Programul implicit. Până la 3 intervale pe zi. Modificările se salvează automat.</p>

        <div className="space-y-2">
          {local.base.map((h, i) => {
            const day = normalizeDay(h);
            return (
              <div key={i} className="p-3 rounded-xl" style={{ backgroundColor: "var(--white)", border: "1px solid var(--cream-dark)" }}>
                <div className="flex items-center gap-3 flex-wrap">
                  <div className="flex items-center gap-2 min-w-[90px]">
                    <Toggle checked={!day.closed} onChange={(v) => updateBaseDay(i, { closed: !v })} />
                    <span className="font-medium text-xs w-8">{DAYS_SHORT[i]}</span>
                  </div>
                  {day.closed ? (
                    <span className="text-xs font-medium" style={{ color: "var(--error)" }}>Închis</span>
                  ) : (
                    <div className="flex items-center gap-2 flex-wrap flex-1">
                      {(day.slots || []).map((slot, si) => {
                        const hasOverlap = day.slots.length > 1 && day.slots.some((other, oi) => {
                          if (oi === si || !other.open || !other.close || !slot.open || !slot.close) return false;
                          return timeToMin(slot.open) < timeToMin(other.close) && timeToMin(slot.close) > timeToMin(other.open);
                        });
                        return (
                          <div key={si} className="flex items-center gap-1 px-2 py-1 rounded-lg" style={{
                            backgroundColor: hasOverlap ? "#FDE8E0" : "var(--cream)",
                            border: hasOverlap ? "2px solid var(--error)" : "1px solid var(--cream-dark)"
                          }}>
                          <input type="time" value={slot.open} onChange={(e) => updateBaseSlot(i, si, "open", e.target.value)}
                            className="px-1.5 py-0.5 rounded border-none text-xs bg-transparent" style={{ width: 90 }} />
                          <span className="text-xs" style={{ color: "var(--warm-gray)" }}>–</span>
                          <input type="time" value={slot.close} onChange={(e) => updateBaseSlot(i, si, "close", e.target.value)}
                            className="px-1.5 py-0.5 rounded border-none text-xs bg-transparent" style={{ width: 90 }} />
                          {day.slots.length > 1 && (
                            <ConfirmDeleteBtn onConfirm={() => removeBaseSlot(i, si)} />
                          )}
                        </div>
                        );
                      })}
                      {(day.slots?.length || 0) < 3 && (
                        <button onClick={() => addBaseSlot(i)}
                          className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition hover:bg-gray-50"
                          style={{ color: "var(--olive)", border: "1px dashed var(--olive-light)" }}>
                          <Plus size={12} /> Interval
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <div className="mt-3 flex items-center justify-end gap-2">
          {saveStatus === "saving" && <span className="text-xs" style={{ color: "var(--warm-gray)" }}>Salvare...</span>}
          {saveStatus === "saved" && <span className="text-xs" style={{ color: "var(--olive)" }}>✓ Salvat</span>}
          {saveStatus === "conflict" && (
            <Btn onClick={handleSaveBase} style={{ backgroundColor: "var(--error)", color: "white", padding: "10px 20px", fontSize: "14px" }}>
              <AlertCircle size={16} /> ⚠️ Verifică și Salvează — Rezervări Afectate
            </Btn>
          )}
        </div>
      </div>

      {/* Overrides */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="font-bold text-sm" style={{ fontFamily: "var(--font-display)", color: "var(--olive)" }}>Excepții / Program Special</h3>
            <p className="text-xs" style={{ color: "var(--warm-gray)" }}>Program diferit pentru o zi sau perioadă. De la = o zi. De la + Până la = interval.</p>
          </div>
          <Btn size="sm" variant="secondary" onClick={() => {
            setEditingOverride({
              id: "", label: "", startDate: toDateStr(new Date()), endDate: "",
              schedule: DEFAULT_HOURS.map((h) => ({ ...normalizeDay(h) })),
            });
            setShowOverrideModal(true);
          }}>
            <Plus size={13} /> Excepție
          </Btn>
        </div>

        {local.overrides.length === 0 ? (
          <p className="text-sm text-center py-6" style={{ color: "var(--warm-gray)" }}>Nicio excepție. Programul standard se aplică mereu.</p>
        ) : (
          <div className="space-y-3">
            {local.overrides.map((ov) => {
              const isSingleDay = !ov.endDate || ov.endDate === ov.startDate;
              const daysInRange = new Set();
              if (ov.startDate) {
                const end = ov.endDate ? new Date(ov.endDate) : new Date(ov.startDate);
                const cur = new Date(ov.startDate);
                let count = 0;
                while (cur <= end && count < 400) {
                  daysInRange.add(DAY_MAP[cur.getDay()]);
                  cur.setDate(cur.getDate() + 1);
                  count++;
                  if (daysInRange.size === 7) break;
                }
              }

              return (
                <div key={ov.id} className="p-4 rounded-2xl" style={{ backgroundColor: "var(--white)", border: "1px solid var(--cream-dark)" }}>
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-bold text-sm" style={{ color: "var(--olive)", fontFamily: "var(--font-display)" }}>{ov.label || "Fără nume"}</h4>
                      <p className="text-xs mt-0.5" style={{ color: "var(--warm-gray)" }}>
                        {isSingleDay ? formatDate(ov.startDate) : `${formatDateShort(ov.startDate)} → ${formatDateShort(ov.endDate)}`}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Btn size="sm" variant="secondary" onClick={() => { setEditingOverride({ ...ov, schedule: ov.schedule.map(normalizeDay) }); setShowOverrideModal(true); }}>
                        <Edit3 size={13} /> Editează
                      </Btn>
                      <Btn size="sm" variant="danger" onClick={() => setDeleteConfirmId(ov.id)}>
                        <Trash2 size={13} /> Șterge
                      </Btn>
                    </div>
                  </div>
                  <div className="flex gap-1.5 flex-wrap">
                    {ov.schedule.map((s, si) => {
                      if (!daysInRange.has(si)) return null;
                      const nd = normalizeDay(s);
                      const baseDay = normalizeDay(local.base[si]);
                      const isStandard = JSON.stringify(nd) === JSON.stringify(baseDay);
                      return (
                        <span key={si} className="text-xs px-2.5 py-1 rounded-lg font-medium"
                          style={{
                            backgroundColor: nd.closed ? "#FDE8E0" : isStandard ? "var(--cream)" : "#E8F0D8",
                            color: nd.closed ? "var(--error)" : isStandard ? "var(--warm-gray)" : "var(--olive)",
                            border: isStandard ? "none" : "1px solid var(--olive-light)"
                          }}>
                          {DAYS_SHORT[si]} {nd.closed ? "Închis" : formatDayHours(nd)}
                          {isStandard && !nd.closed && " (standard)"}
                        </span>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Conflict Warning */}
      <Modal isOpen={!!conflictWarning} onClose={() => setConflictWarning(null)} title="⚠️ Rezervări Afectate" priority>
        {conflictWarning && (() => {
          // Group conflicts by date
          const byDate = {};
          conflictWarning.conflicts.forEach((r) => {
            if (!byDate[r.date]) byDate[r.date] = { count: 0, people: 0 };
            byDate[r.date].count++;
            byDate[r.date].people += r.partySize;
          });
          const totalPeople = conflictWarning.conflicts.reduce((s, r) => s + r.partySize, 0);
          return (
            <div>
              <div className="p-4 rounded-xl mb-4" style={{ backgroundColor: "#FFF3E0", border: "1px solid #E6A817" }}>
                <p className="text-sm font-bold mb-1" style={{ color: "#E6A817" }}>
                  {conflictWarning.conflicts.length} rezervări · {totalPeople} persoane afectate
                </p>
                <p className="text-xs" style={{ color: "var(--warm-gray)" }}>
                  Dacă salvezi, acestea vor apărea în Rezervări → filtrul "Afectate" unde trebuie rezolvate (anulate sau mutate).
                </p>
              </div>
              <div className="space-y-1.5 mb-4">
                {Object.entries(byDate).sort(([a], [b]) => a.localeCompare(b)).map(([date, stats]) => (
                  <div key={date} className="flex items-center justify-between p-2.5 rounded-xl" style={{ backgroundColor: "#FDE8E0" }}>
                    <span className="text-sm font-bold" style={{ color: "var(--error)" }}>{formatDate(date)}</span>
                    <span className="text-xs" style={{ color: "var(--warm-gray)" }}>{stats.count} rezervări · {stats.people} persoane</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-end gap-2">
                <Btn variant="ghost" onClick={() => setConflictWarning(null)}>Renunță</Btn>
                <Btn variant="danger" onClick={conflictWarning.onConfirm}>
                  <AlertCircle size={14} /> Salvează și marchează afectate
                </Btn>
              </div>
            </div>
          );
        })()}
      </Modal>

      {/* Delete Override Confirmation */}
      <Modal isOpen={!!deleteConfirmId} onClose={() => setDeleteConfirmId(null)} title="Confirmare Ștergere">
        <div className="text-center">
          <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3" style={{ backgroundColor: "#FDE8E0" }}>
            <Trash2 size={20} style={{ color: "var(--error)" }} />
          </div>
          <p className="text-sm mb-1">Ești sigur că vrei să ștergi această excepție?</p>
          <p className="text-xs mb-5" style={{ color: "var(--warm-gray)" }}>Programul standard se va aplica din nou.</p>
          <div className="flex justify-center gap-3">
            <Btn variant="ghost" onClick={() => setDeleteConfirmId(null)}>Anulează</Btn>
            <Btn variant="danger" onClick={handleDeleteConfirmed}><Trash2 size={14} /> Șterge</Btn>
          </div>
        </div>
      </Modal>

      {/* Override Edit Modal */}
      <Modal isOpen={showOverrideModal} onClose={() => { setShowOverrideModal(false); setEditingOverride(null); }}
        title={editingOverride?.id ? "Editează Excepție" : "Excepție Nouă"} wide>
        {editingOverride && (
          <OverrideForm override={editingOverride} onChange={setEditingOverride} baseSchedule={local.base} reservations={reservations} currentHours={normalized}
            onSave={(ov) => handleSaveOverride(ov, true)}
            onCancel={() => { setShowOverrideModal(false); setEditingOverride(null); }} />
        )}
      </Modal>
    </div>
  );
}

function OverrideForm({ override, onChange, onSave, onCancel, baseSchedule, reservations = [], currentHours = {} }) {
  const isSingleDay = !override.endDate || override.endDate === override.startDate;

  // Detect conflicts per day: reservation was OK in current hours but NOT OK in the new override
  const dayConflicts = useMemo(() => {
    if (!override.startDate) return {};
    const todayStr = toDateStr(new Date());
    const endDate = override.endDate || override.startDate;
    const futureRes = reservations.filter((r) => r.date >= todayStr && r.date >= override.startDate && r.date <= endDate && !["cancelled", "completed", "noshow"].includes(r.status));
    const conflicts = {};

    futureRes.forEach((r) => {
      const dayIdx = getDayIndex(r.date);
      const resMin = timeToMin(r.time);
      const resEnd = getReservationEndMin(resMin, r.duration || 90);

      // Check if it fits in CURRENT saved hours (before this override)
      const oldDaySchedule = normalizeDay(resolveHoursForDate(currentHours, r.date));
      const fitsOld = oldDaySchedule && !oldDaySchedule.closed && oldDaySchedule.slots?.some((s) => resMin >= timeToMin(s.open) && resEnd <= timeToMin(s.close));

      // Check if it fits in the NEW override schedule
      const newDaySchedule = normalizeDay(override.schedule[dayIdx]);
      const fitsNew = newDaySchedule && !newDaySchedule.closed && newDaySchedule.slots?.some((s) => resMin >= timeToMin(s.open) && resEnd <= timeToMin(s.close));

      // Only conflict if it WAS ok but NOW isn't
      if (fitsOld && !fitsNew) {
        if (!conflicts[dayIdx]) conflicts[dayIdx] = 0;
        conflicts[dayIdx]++;
      }
    });
    return conflicts;
  }, [override, reservations, currentHours]);

  const hasAnyConflict = Object.keys(dayConflicts).length > 0;
  const totalConflicts = Object.values(dayConflicts).reduce((s, c) => s + c, 0);

  const daysInRange = useMemo(() => {
    if (!override.startDate) return new Set();
    const end = override.endDate ? new Date(override.endDate) : new Date(override.startDate);
    const days = new Set();
    const cur = new Date(override.startDate);
    let count = 0;
    while (cur <= end && count < 400) {
      days.add(DAY_MAP[cur.getDay()]);
      cur.setDate(cur.getDate() + 1);
      count++;
      if (days.size === 7) break;
    }
    return days;
  }, [override.startDate, override.endDate]);

  const updateScheduleDay = (i, updates) => {
    const sched = [...override.schedule];
    sched[i] = { ...normalizeDay(sched[i]), ...updates };
    onChange({ ...override, schedule: sched });
  };

  const addSlot = (i) => {
    const day = normalizeDay(override.schedule[i]);
    if ((day.slots?.length || 0) >= 3) return;
    updateScheduleDay(i, { slots: [...(day.slots || []), { open: "12:00", close: "15:00" }] });
  };

  const removeSlot = (i, si) => {
    const day = normalizeDay(override.schedule[i]);
    updateScheduleDay(i, { slots: day.slots.filter((_, idx) => idx !== si) });
  };

  const updateSlot = (i, si, field, value) => {
    const day = normalizeDay(override.schedule[i]);
    const slots = [...day.slots];
    slots[si] = { ...slots[si], [field]: value };
    updateScheduleDay(i, { slots });
  };

  return (
    <div>
      <Input label="Denumire" value={override.label} onChange={(e) => onChange({ ...override, label: e.target.value })}
        placeholder="ex: Crăciun 2026, Program Vară..." />

      <div className="grid grid-cols-2 gap-3">
        <Input label="De la" type="date" value={override.startDate}
          onChange={(e) => onChange({ ...override, startDate: e.target.value })} />
        <div>
          <Input label="Până la (gol = doar ziua de start)" type="date" value={override.endDate || ""}
            onChange={(e) => onChange({ ...override, endDate: e.target.value || "" })} />
          {isSingleDay && override.startDate && (
            <p className="text-[10px] -mt-2 ml-1" style={{ color: "var(--olive)" }}>📅 Se aplică doar pe {formatDate(override.startDate)}</p>
          )}
        </div>
      </div>

      {override.startDate && daysInRange.size > 0 && (
        <div className="mt-3 mb-2">
          <label className="block text-sm font-medium mb-2" style={{ color: "var(--charcoal)" }}>
            Program pe {isSingleDay ? "ziua respectivă" : `zilele din interval (${daysInRange.size})`}
          </label>
          <div className="space-y-2">
            {override.schedule.map((h, i) => {
              if (!daysInRange.has(i)) return null;
              const day = normalizeDay(h);
              const baseDay = normalizeDay(baseSchedule[i]);
              const isStandard = JSON.stringify(day) === JSON.stringify(baseDay);

              const hasConflict = dayConflicts[i] > 0;

              return (
                <div key={i} className="p-3 rounded-xl" style={{
                  backgroundColor: hasConflict ? "#FFF3E0" : isStandard ? "var(--cream)" : "#E8F0D8",
                  border: hasConflict ? "2px solid #E6A817" : isStandard ? "1px solid var(--cream-dark)" : "1px solid var(--olive-light)"
                }}>
                  <div className="flex items-center gap-3 flex-wrap">
                    <div className="flex items-center gap-2 min-w-[110px]">
                      <Toggle checked={!day.closed} onChange={(v) => updateScheduleDay(i, { closed: !v })} />
                      <span className="font-medium text-xs w-8">{DAYS_SHORT[i]}</span>
                      {hasConflict && <span className="text-[9px] px-1.5 py-0.5 rounded font-bold" style={{ backgroundColor: "#E6A817", color: "white" }}>⚠️ {dayConflicts[i]}</span>}
                      {!hasConflict && isStandard && !day.closed && <span className="text-[9px] px-1.5 py-0.5 rounded" style={{ backgroundColor: "var(--cream-dark)", color: "var(--warm-gray)" }}>Std</span>}
                      {!hasConflict && !isStandard && !day.closed && <span className="text-[9px] px-1.5 py-0.5 rounded" style={{ backgroundColor: "var(--olive)", color: "white" }}>Mod</span>}
                    </div>
                    {day.closed ? (
                      <span className="text-xs font-medium" style={{ color: "var(--error)" }}>Închis</span>
                    ) : (
                      <div className="flex items-center gap-2 flex-wrap flex-1">
                        {(day.slots || []).map((slot, si) => {
                          const hasOverlap = day.slots.length > 1 && day.slots.some((other, oi) => {
                            if (oi === si || !other.open || !other.close || !slot.open || !slot.close) return false;
                            return timeToMin(slot.open) < timeToMin(other.close) && timeToMin(slot.close) > timeToMin(other.open);
                          });
                          return (
                          <div key={si} className="flex items-center gap-1 px-2 py-1 rounded-lg" style={{
                            backgroundColor: hasOverlap ? "#FDE8E0" : "var(--white)",
                            border: hasOverlap ? "2px solid var(--error)" : "1px solid var(--cream-dark)"
                          }}>
                            <input type="time" value={slot.open} onChange={(e) => updateSlot(i, si, "open", e.target.value)}
                              className="px-1.5 py-0.5 rounded border-none text-xs bg-transparent" style={{ width: 90 }} />
                            <span className="text-xs" style={{ color: "var(--warm-gray)" }}>–</span>
                            <input type="time" value={slot.close} onChange={(e) => updateSlot(i, si, "close", e.target.value)}
                              className="px-1.5 py-0.5 rounded border-none text-xs bg-transparent" style={{ width: 90 }} />
                            {day.slots.length > 1 && (
                              <ConfirmDeleteBtn onConfirm={() => removeSlot(i, si)} />
                            )}
                          </div>
                          );
                        })}
                        {(day.slots?.length || 0) < 3 && (
                          <button onClick={() => addSlot(i)}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition hover:bg-white"
                            style={{ color: "var(--olive)", border: "1px dashed var(--olive-light)" }}>
                            <Plus size={12} /> Interval
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {!override.startDate && (
        <p className="text-sm text-center py-4" style={{ color: "var(--warm-gray)" }}>Alege o dată de start.</p>
      )}

      {hasAnyConflict && (
        <div className="p-2 rounded-xl mb-2 text-xs font-medium" style={{ backgroundColor: "#FFF3E0", color: "#E6A817", border: "1px solid #E6A817" }}>
          ⚠️ {totalConflicts} rezervări afectate de această excepție
        </div>
      )}

      <div className="flex justify-end gap-2 mt-4">
        <Btn variant="ghost" onClick={onCancel}>Anulează</Btn>
        <Btn onClick={() => onSave(override)} disabled={!override.startDate}
          style={hasAnyConflict ? { backgroundColor: "#E6A817", color: "white", borderColor: "#E6A817" } : {}}>
          {hasAnyConflict ? <><AlertCircle size={13} /> Salvează ({totalConflicts} afectate)</> : <><Save size={13} /> Salvează</>}
        </Btn>
      </div>
    </div>
  );
}
