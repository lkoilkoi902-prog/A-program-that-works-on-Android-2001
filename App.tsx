
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { HashRouter, Routes, Route, Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { Product, Expense, Invoice, InvoiceItem, DebtLogEntry, ManualTransaction, SoundSettings, CartonsToOrderState, AutoDownloadBackupConfig } from './types';
import TreasuryLock from './TreasuryLock';
import InventoryLock from './InventoryLock';
import DataManagementLock from './DataManagementLock';
import SoundSettingsPage from './SoundSettingsPage';
import DataManagementPage from './DataManagementPage';

// --- ICONS ---
const SaleIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
);
const InventoryIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" /></svg>
);
const ExpenseIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9 8h6m-5 4h.01M12 16h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
);
const DataIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4" /></svg>
);
const InvoiceIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
);
const DebtsIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5h-4" />
    </svg>
);
const HistoryIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);
const PlusIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" /></svg>
);
const MinusIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" /></svg>
);
const PencilIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" />
    </svg>
);
const TrashIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
);
const ClipboardListIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
    </svg>
);
const WarningIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2 text-red-400" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.21 3.03-1.742 3.03H4.42c-1.532 0-2.492-1.696-1.742-3.03l5.58-9.92zM10 13a1 1 0 110-2 1 1 0 010 2zm-1-4a1 1 0 011-1h.01a1 1 0 110 2H10a1 1 0 01-1-1z" clipRule="evenodd" /></svg>
);
const CheckCircleIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
);
const SalesLogIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
);
const LockClosedIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
);
const ReturnIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 15l-3-3m0 0l3-3m-3 3h8a6 6 0 000-12h-3" />
  </svg>
);
const LowStockIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2zM12 8v4m0 4h.01" />
  </svg>
);
const DocumentTextIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
  </svg>
);
const SpeakerWaveIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.664 12 4.107 12 5v14c0 .893-1.077 1.336-1.707.707L5.586 15z" />
  </svg>
);
const MenuIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);
const XIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);
const PrinterIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} {...props}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
    </svg>
);


// --- DUMMY DATA ---
const initialProducts: Product[] = [
    { id: '1', name: 'لابتوب Dell XPS 15', barcode: '884116377755', category: 'لابتوبات', price: 6500, costPrice: 5800, quantity: 15, minQuantity: 5, trackingMethod: 'quantity' },
    { id: '2', name: 'شاشة Samsung Odyssey G7', barcode: '887276495358', category: 'شاشات', price: 2800, costPrice: 2450, quantity: 22, minQuantity: 10, trackingMethod: 'quantity' },
    { id: '3', name: 'كيبورد Logitech MX Keys', barcode: '097855152136', category: 'اكسسوارات', price: 450, costPrice: 380, quantity: 40, minQuantity: 15, trackingMethod: 'quantity' },
    { id: '4', name: 'ماوس Logitech MX Master 3', barcode: '097855148221', category: 'اكسسوارات', price: 400, costPrice: 330, quantity: 35, minQuantity: 15, trackingMethod: 'quantity' },
    { id: '5', name: 'معالج Intel Core i9-13900K', barcode: '735858526562', category: 'مكونات', price: 2500, costPrice: 2200, quantity: 4, minQuantity: 5, trackingMethod: 'quantity' },
    { id: '6', name: 'كرت شاشة NVIDIA RTX 4080', barcode: '812674025219', category: 'مكونات', price: 5000, costPrice: 4500, quantity: 12, minQuantity: 8, trackingMethod: 'quantity' },
    { id: '7', name: 'رصيد خدمات صيانة', barcode: 'SVC-001', category: 'خدمات', price: 0, quantity: 5000, trackingMethod: 'value' },
];

const initialExpenses: Expense[] = [
    { id: '1', description: 'فاتورة كهرباء', amount: 350, date: '2023-10-15' },
    { id: '2', description: 'إيجار المحل', amount: 2000, date: '2023-10-01' },
];

const initialInvoices: Invoice[] = [];
const initialDebtLog: DebtLogEntry[] = [];
const initialManualTransactions: ManualTransaction[] = [];
const initialSoundSettings: SoundSettings = { base64Audio: null, fileName: null, mimeType: null, volume: 0.5, isMuted: false };
const initialCartonsToOrder: CartonsToOrderState = {};
const initialAutoDownloadBackupConfig: AutoDownloadBackupConfig = { isEnabled: false, encryptionPassword: '', lastDownloadTimestamp: null };


// --- UTILITY & HELPER FUNCTIONS ---
const loadFromLocalStorage = <T,>(key: string, initialValue: T): T => {
    try {
        const item = window.localStorage.getItem(key);
        return item ? JSON.parse(item) : initialValue;
    } catch (error) {
        console.error(`Error loading ${key} from localStorage`, error);
        return initialValue;
    }
};

const formatCurrency = (amount: number) => {
    return amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const base64ToBlob = (base64: string, mimeType: string) => {
    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    return new Blob([byteArray], { type: mimeType });
};

// --- Crypto Helpers ---
const arrayBufferToBase64 = (buffer: ArrayBuffer): string => {
    let binary = '';
    const bytes = new Uint8Array(buffer);
    bytes.forEach((byte) => binary += String.fromCharCode(byte));
    return window.btoa(binary);
};

const base64ToArrayBuffer = (base64: string): ArrayBuffer => {
    const binary_string = window.atob(base64);
    const len = binary_string.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binary_string.charCodeAt(i);
    }
    return bytes.buffer;
};

const getCryptoKey = async (password: string, salt: Uint8Array) => {
    const enc = new TextEncoder();
    const keyMaterial = await crypto.subtle.importKey(
        'raw',
        enc.encode(password),
        { name: 'PBKDF2' },
        false,
        ['deriveKey']
    );
    return crypto.subtle.deriveKey(
        {
            name: 'PBKDF2',
            salt: salt,
            iterations: 100000,
            hash: 'SHA-256',
        },
        keyMaterial,
        { name: 'AES-GCM', length: 256 },
        true,
        ['encrypt', 'decrypt']
    );
};

const encryptData = async (data: string, password: string): Promise<string> => {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const key = await getCryptoKey(password, salt);
    const encryptedContent = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv: iv },
        key,
        new TextEncoder().encode(data)
    );

    const encryptedData = {
        isEncrypted: true,
        salt: arrayBufferToBase64(salt.buffer),
        iv: arrayBufferToBase64(iv.buffer),
        ciphertext: arrayBufferToBase64(encryptedContent),
    };
    return JSON.stringify(encryptedData, null, 2);
};

const decryptData = async (encryptedJson: string, password: string): Promise<string> => {
    const encryptedData = JSON.parse(encryptedJson);
    const salt = base64ToArrayBuffer(encryptedData.salt);
    const iv = base64ToArrayBuffer(encryptedData.iv);
    const ciphertext = base64ToArrayBuffer(encryptedData.ciphertext);
    const key = await getCryptoKey(password, new Uint8Array(salt));

    try {
        const decrypted = await crypto.subtle.decrypt(
            { name: 'AES-GCM', iv: new Uint8Array(iv) },
            key,
            ciphertext
        );
        return new TextDecoder().decode(decrypted);
    } catch (error) {
        console.error("Decryption failed:", error);
        throw new Error("فشل فك التشفير. قد تكون كلمة المرور غير صحيحة.");
    }
};


// --- COMPONENTS ---
interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    children: React.ReactNode;
    size?: 'md' | 'lg' | 'xl';
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, size = 'md' }) => {
    if (!isOpen) return null;
    const sizeClasses = {
        md: 'max-w-md',
        lg: 'max-w-lg',
        xl: 'max-w-xl',
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex justify-center items-center z-50 transition-opacity duration-300 p-4" onClick={onClose}>
            <div 
                onClick={(e) => e.stopPropagation()}
                className={`bg-slate-800 rounded-lg shadow-2xl w-full ${sizeClasses[size]} sm:w-full transform transition-all duration-300 scale-95 animate-fade-in-up max-h-[90vh] flex flex-col`}
            >
                <div className="flex justify-between items-center border-b border-slate-700 pb-3 mb-4 pt-6 px-6 flex-shrink-0">
                    <h2 className="text-xl font-bold text-cyan-400">{title}</h2>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors text-3xl leading-none">&times;</button>
                </div>
                <div className="overflow-y-auto px-6 pb-6">
                    {children}
                </div>
            </div>
            <style>{`
                @keyframes fade-in-up {
                    from { opacity: 0; transform: translateY(20px) scale(0.95); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
                .animate-fade-in-up {
                    animation: fade-in-up 0.3s ease-out forwards;
                }
            `}</style>
        </div>
    );
};

const LoadMoreButton = ({ onClick, remaining }: { onClick: () => void, remaining: number }) => {
    if (remaining <= 0) return null;
    return (
        <button 
            onClick={onClick} 
            className="w-full py-3 mt-4 bg-slate-700 hover:bg-slate-600 text-slate-200 font-semibold rounded-md transition-colors border border-slate-600 flex justify-center items-center gap-2"
        >
            عرض المزيد ({remaining} عنصر متبقي)
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
        </button>
    )
};

// Memoized Product Card to prevent unnecessary re-renders in SalesPage
const ProductCard = React.memo(({ product, onClick }: { product: Product; onClick: (product: Product) => void }) => {
    const trackingMethod = product.trackingMethod ?? 'quantity';
    const isOutOfStock = product.quantity <= 0;
    const isLowStock = trackingMethod === 'quantity' && ((product.minQuantity !== undefined && product.quantity <= product.minQuantity) || isOutOfStock);

    return (
        <div className={`bg-slate-800 rounded-lg shadow-lg p-4 flex flex-col justify-between transition-transform transform hover:-translate-y-1 ${isOutOfStock ? 'opacity-50' : 'cursor-pointer'}`}
            onClick={() => onClick(product)}>
            <div>
                <h3 className="font-bold text-lg mb-1">{product.name}</h3>
                <p className="text-sm text-slate-400">{product.category}</p>
            </div>
            <div className="flex justify-between items-center mt-4">
                <span className="text-cyan-400 font-bold">
                    {trackingMethod === 'quantity' ? `${formatCurrency(product.price)} جنيه` : 'بيع بالقيمة'}
                </span>
                <span className={`px-3 py-1 text-sm rounded-full font-semibold ${
                    isLowStock
                    ? 'bg-red-500/20 text-red-300'
                    : product.quantity > 5 ? 'bg-green-500/20 text-green-300'
                    : 'bg-yellow-500/20 text-yellow-300'
                }`}>
                    {trackingMethod === 'quantity' ? `المخزون: ${product.quantity}` : `الرصيد: ${formatCurrency(product.quantity)}`}
                </span>
            </div>
        </div>
    );
});

type CartItem = { 
    id: string; // Unique ID for the cart entry
    productId: string; 
    name: string; 
    quantity: number; 
    price: number;
    costPrice?: number;
    stock: number;
    trackingMethod: 'quantity' | 'value';
    isCustom?: boolean;
};

interface AppState {
    products: Product[];
    setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
    expenses: Expense[];
    setExpenses: React.Dispatch<React.SetStateAction<Expense[]>>;
    invoices: Invoice[];
    setInvoices: React.Dispatch<React.SetStateAction<Invoice[]>>;
    debtLog: DebtLogEntry[];
    setDebtLog: React.Dispatch<React.SetStateAction<DebtLogEntry[]>>;
    manualTransactions: ManualTransaction[];
    setManualTransactions: React.Dispatch<React.SetStateAction<ManualTransaction[]>>;
    setToastMessage: (message: string) => void;
    addDebtLogEntry: (entry: Omit<DebtLogEntry, 'id' | 'timestamp'>) => void;
    cart: CartItem[];
    setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
    soundSettings: SoundSettings; // Added SoundSettings to AppState
    setSoundSettings: React.Dispatch<React.SetStateAction<SoundSettings>>; // Setter for SoundSettings
    cartonsToOrder: CartonsToOrderState; // New: cartonsToOrder state
    setCartonsToOrder: React.Dispatch<React.SetStateAction<CartonsToOrderState>>; // New: setter for cartonsToOrder
    autoDownloadBackupConfig: AutoDownloadBackupConfig; // New: autoDownloadBackupConfig state
    setAutoDownloadBackupConfig: React.Dispatch<React.SetStateAction<AutoDownloadBackupConfig>>; // New: setter for autoDownloadBackupConfig
}



// --- PAGES ---
const SalesPage: React.FC<Pick<AppState, 'products' | 'setProducts' | 'invoices' | 'setInvoices' | 'setToastMessage' | 'addDebtLogEntry' | 'cart' | 'setCart' | 'soundSettings'>> = ({ products, setProducts, invoices, setInvoices, setToastMessage, addDebtLogEntry, cart, setCart, soundSettings }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [barcode, setBarcode] = useState('');
    const [customerName, setCustomerName] = useState('');
    const [receivedBy, setReceivedBy] = useState('');
    const [partialPaidAmount, setPartialPaidAmount] = useState(''); // New state for partial payment
    const [valueSaleModal, setValueSaleModal] = useState<{isOpen: boolean; product: Product | null}>({isOpen: false, product: null});
    const valueSaleAmountRef = useRef<HTMLInputElement>(null);
    const [isManualItemModalOpen, setManualItemModalOpen] = useState(false);
    const manualItemFormRef = useRef<HTMLFormElement>(null);
    const [totalOverride, setTotalOverride] = useState('');
    const barcodeInputRef = useRef<HTMLInputElement>(null);
    const barcodeNotFoundTimerRef = useRef<number | null>(null);
    
    // Mobile cart state
    const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);

    // Pagination state
    const [displayLimit, setDisplayLimit] = useState(48);

    // Audio context for cashier sound
    const audioContextRef = useRef<AudioContext | null>(null);
    const cachedAudioBufferRef = useRef<AudioBuffer | null>(null);
    const lastLoadedAudioBase64Ref = useRef<string | null>(null);

    const playCashierSound = useCallback(async () => {
        if (soundSettings.isMuted) return; // Respect global mute setting

        if (!audioContextRef.current) {
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        }

        const volume = soundSettings.volume;

        if (soundSettings.base64Audio && soundSettings.mimeType) {
            try {
                // Only decode if the audio file has changed or not yet cached
                if (soundSettings.base64Audio !== lastLoadedAudioBase64Ref.current || !cachedAudioBufferRef.current) {
                    const audioBlob = base64ToBlob(soundSettings.base64Audio, soundSettings.mimeType);
                    const arrayBuffer = await audioBlob.arrayBuffer();
                    cachedAudioBufferRef.current = await audioContextRef.current.decodeAudioData(arrayBuffer);
                    lastLoadedAudioBase64Ref.current = soundSettings.base64Audio;
                }

                if (cachedAudioBufferRef.current) {
                    const source = audioContextRef.current.createBufferSource();
                    source.buffer = cachedAudioBufferRef.current;

                    const gainNode = audioContextRef.current.createGain();
                    gainNode.gain.setValueAtTime(volume, audioContextRef.current.currentTime);
                    
                    source.connect(gainNode);
                    gainNode.connect(audioContextRef.current.destination);
                    source.start(0);
                    return; // Custom sound played, exit
                }
            } catch (error) {
                console.error("Error playing custom audio:", error);
                setToastMessage("فشل تشغيل الصوت المخصص، تشغيل الصوت الافتراضي.");
                // Fallback to default beep
            }
        }
        
        // Default beep sound if no custom sound or error
        const oscillator = audioContextRef.current.createOscillator();
        const gainNode = audioContextRef.current.createGain();

        oscillator.type = 'sine'; // Sine wave for a clean beep
        oscillator.frequency.setValueAtTime(440, audioContextRef.current.currentTime); // A4 note
        gainNode.gain.setValueAtTime(0.3 * volume, audioContextRef.current.currentTime); // Respect global volume
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContextRef.current.destination);

        oscillator.start(audioContextRef.current.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioContextRef.current.currentTime + 0.2); // Fade out quickly
        oscillator.stop(audioContextRef.current.currentTime + 0.2); // Stop after 0.2 seconds
    }, [soundSettings.isMuted, soundSettings.volume, soundSettings.base64Audio, soundSettings.mimeType, setToastMessage]);

    useEffect(() => {
        barcodeInputRef.current?.focus();
        return () => {
            if (barcodeNotFoundTimerRef.current) {
                clearTimeout(barcodeNotFoundTimerRef.current);
            }
            if (audioContextRef.current) {
                audioContextRef.current.close();
                audioContextRef.current = null;
                cachedAudioBufferRef.current = null; // Clear cached buffer on unmount
                lastLoadedAudioBase64Ref.current = null;
            }
        };
    }, []);
    
    // Reset pagination when search changes
    useEffect(() => {
        setDisplayLimit(48);
    }, [searchTerm]);


    const addToCart = useCallback((product: Product) => {
        const trackingMethod = product.trackingMethod ?? 'quantity';

        if (trackingMethod === 'value') {
            if (product.quantity <= 0) {
                 setToastMessage(`نفد الرصيد من ${product.name}`);
                 return;
            }
            setValueSaleModal({ isOpen: true, product: product });
            return;
        }

        if (product.quantity <= 0) {
            setToastMessage(`المنتج ${product.name} غير متوفر بالمخزون`);
            return;
        }
        setCart(prevCart => {
            const existingItem = prevCart.find(item => item.productId === product.id && !item.isCustom);
            if (existingItem) {
                if (existingItem.quantity < product.quantity) {
                    playCashierSound(); // Play sound on successful add
                    return prevCart.map(item =>
                        item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item
                    );
                } else {
                    setToastMessage(`لا يمكن إضافة المزيد من ${product.name}, الكمية المتاحة ${product.quantity}`);
                    return prevCart;
                }
            } else {
                playCashierSound(); // Play sound on successful add
                return [...prevCart, { id: Date.now().toString(), productId: product.id, name: product.name, price: product.price, costPrice: product.costPrice, quantity: 1, stock: product.quantity, trackingMethod: 'quantity' }];
            }
        });
    }, [setCart, setToastMessage, setValueSaleModal, playCashierSound]);

    const handleValueSale = (e: React.FormEvent) => {
        e.preventDefault();
        if (!valueSaleModal.product || !valueSaleAmountRef.current) return;
        
        const product = valueSaleModal.product;
        const amount = Number(valueSaleAmountRef.current.value);

        if (amount <= 0 || amount > product.quantity) {
             setToastMessage(`المبلغ يجب أن يكون بين 0 و ${formatCurrency(product.quantity)}`);
             return;
        }

        const newCartItem: CartItem = {
            id: Date.now().toString(),
            productId: product.id,
            name: product.name,
            quantity: 1,
            price: amount,
            stock: product.quantity,
            trackingMethod: 'value',
        };

        setCart(prev => [...prev, newCartItem]);
        setValueSaleModal({isOpen: false, product: null});
        playCashierSound(); // Play sound on successful add
    };
    
    const handleBarcodeChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const newBarcode = e.target.value;
        setBarcode(newBarcode);
    
        if (barcodeNotFoundTimerRef.current) {
            clearTimeout(barcodeNotFoundTimerRef.current);
        }
    
        if (!newBarcode.trim()) {
            return;
        }
    
        const product = products.find(p => p.barcode === newBarcode.trim());
        if (product) {
            addToCart(product);
            setBarcode('');
        } else {
            barcodeNotFoundTimerRef.current = window.setTimeout(() => {
                if (barcodeInputRef.current?.value === newBarcode) {
                    setToastMessage(`لم يتم العثور على منتج بهذا الباركود.`);
                }
            }, 800);
        }
    }, [products, addToCart, setToastMessage]);

    const handleAddManualItem = (e: React.FormEvent) => {
        e.preventDefault();
        if (!manualItemFormRef.current) return;
    
        const formData = new FormData(manualItemFormRef.current);
        const name = formData.get('name') as string;
        const price = Number(formData.get('price'));
        const quantity = Number(formData.get('quantity'));
    
        if (!name.trim() || price < 0 || quantity <= 0) {
            setToastMessage("يرجى إدخال جميع البيانات بشكل صحيح.");
            return;
        }
    
        const newCartItem: CartItem = {
            id: Date.now().toString(),
            productId: `custom-${Date.now()}`,
            name: name,
            quantity: quantity,
            price: price,
            stock: Infinity,
            trackingMethod: 'quantity',
            isCustom: true,
        };
    
        setCart(prev => [...prev, newCartItem]);
        setManualItemModalOpen(false);
        playCashierSound(); // Play sound on successful add
    };

    const updateCartItem = (cartId: string, field: 'quantity' | 'price', value: number) => {
        setCart(prevCart => {
            const newCart = prevCart.map(item => {
                if (item.id === cartId) {
                    const updatedItem = { ...item };
                    if (field === 'quantity') {
                        if (value > item.stock && !item.isCustom) {
                            setToastMessage(`الكمية القصوى المتاحة هي ${item.stock}`);
                            updatedItem.quantity = item.stock;
                        } else {
                            updatedItem.quantity = value;
                        }
                    } else if (field === 'price') {
                         updatedItem.price = value >= 0 ? value : 0;
                    }
                    return updatedItem;
                }
                return item;
            });
            // Remove item if quantity becomes 0 or less, but not for value-based items
            return newCart.filter(item => item.trackingMethod === 'value' || item.quantity > 0);
        });
    };
    
    const removeFromCart = (cartId: string) => {
        setCart(prevCart => prevCart.filter(item => item.id !== cartId));
    }

    const cartTotal = useMemo(() => cart.reduce((total, item) => total + (item.price * item.quantity), 0), [cart]);
    const finalTotal = useMemo(() => (totalOverride.trim() === '' ? cartTotal : Number(totalOverride)), [totalOverride, cartTotal]);


    const handleCheckout = (isDebt: boolean) => {
        if (cart.length === 0) return;

        if (isDebt && !customerName.trim()) {
            setToastMessage('لتسجيل الدين، يجب إدخال اسم العميل أولاً.');
            return;
        }

        let actualPaidAmount = 0;
        if (isDebt) {
            const partialAmount = Number(partialPaidAmount);
            if (partialPaidAmount.trim() !== '' && (isNaN(partialAmount) || partialAmount < 0 || partialAmount > finalTotal)) {
                setToastMessage(`مبلغ الدفعة الجزئية يجب أن يكون رقماً صحيحاً بين 0 و ${formatCurrency(finalTotal)}.`);
                return;
            }
            actualPaidAmount = partialAmount;
        } else {
            actualPaidAmount = finalTotal;
        }


        const totalCostOfGoods = cart.reduce((cost, item) => {
            if (item.isCustom) {
                return cost;
            }
            if (item.trackingMethod === 'value') {
                return cost + item.price;
            }
            const itemCost = item.costPrice === undefined ? item.price : item.costPrice;
            return cost + (itemCost * item.quantity);
        }, 0);

        const totalProfit = finalTotal - totalCostOfGoods;

        const newInvoice: Invoice = {
            id: Date.now().toString(),
            invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
            date: new Date().toISOString().split('T')[0],
            items: cart.map(item => ({
                productId: item.productId,
                productName: item.name,
                quantity: item.quantity,
                price: item.price,
                costPrice: item.costPrice,
            })),
            totalAmount: finalTotal,
            totalProfit: totalProfit,
            paidAmount: actualPaidAmount,
            status: isDebt ? 'debt' : 'paid',
            customerName: isDebt ? customerName.trim() : 'عميل نقدي',
            receivedBy: receivedBy.trim() || undefined,
        };
        
        setInvoices(prevInvoices => [newInvoice, ...prevInvoices]);

        if (isDebt) {
            addDebtLogEntry({
                action: 'create',
                details: `إنشاء فاتورة دين جديدة للعميل ${newInvoice.customerName}`,
                invoiceNumber: newInvoice.invoiceNumber,
                customerName: newInvoice.customerName,
                amount: newInvoice.totalAmount,
            });
            if (actualPaidAmount > 0) {
                addDebtLogEntry({
                    action: 'apply_payment',
                    details: `تسجيل دفعة جزئية (${formatCurrency(actualPaidAmount)}) عند إنشاء فاتورة الدين ${newInvoice.invoiceNumber} للعميل ${newInvoice.customerName}`,
                    invoiceNumber: newInvoice.invoiceNumber,
                    customerName: newInvoice.customerName,
                    amount: actualPaidAmount,
                    receivedBy: receivedBy.trim() || undefined,
                });
            }
        }
        
        setProducts(prevProducts => {
            const productsToUpdate = new Map<string, number>(); // <productId, totalDeduction>
            cart.forEach(cartItem => {
                if (cartItem.isCustom) return;
                
                const currentDeduction = productsToUpdate.get(cartItem.productId) || 0;
                const deductAmount = (cartItem.trackingMethod ?? 'quantity') === 'value'
                    ? cartItem.price
                    : cartItem.quantity;
                productsToUpdate.set(cartItem.productId, currentDeduction + deductAmount);
            });

            return prevProducts.map(product => {
                if (productsToUpdate.has(product.id)) {
                    const newQuantity = product.quantity - productsToUpdate.get(product.id)!;
                    return { ...product, quantity: newQuantity }; // Create a new object
                }
                return product;
            });
        });
        
        // Clear cart and reset fields for next sale
        setCart([]);
        setCustomerName('');
        setReceivedBy('');
        setPartialPaidAmount(''); // Clear partial paid amount
        setTotalOverride('');
        setToastMessage(`تم إنشاء الفاتورة رقم ${newInvoice.invoiceNumber} بنجاح.`);
        setIsMobileCartOpen(false); // Close mobile cart after checkout
    };

    const handlePrintCart = () => {
        if (cart.length === 0) {
             setToastMessage('السلة فارغة، لا يمكن طباعة الفاتورة.');
             return;
        }

        const totalAmount = totalOverride.trim() === '' ? cartTotal : Number(totalOverride);
        
        // Create a new window for printing
        const printWindow = window.open('', '_blank');
        if (!printWindow) {
            setToastMessage('يرجى السماح بالنوافذ المنبثقة للطباعة');
            return;
        }

        const htmlContent = `
            <!DOCTYPE html>
            <html dir="rtl" lang="ar">
            <head>
                <meta charset="UTF-8">
                <title>فاتورة مبيعات</title>
                <style>
                    body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 20px; direction: rtl; }
                    .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #333; padding-bottom: 10px; }
                    h2 { margin: 5px 0; }
                    .info { margin-bottom: 15px; }
                    table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
                    th, td { border: 1px solid #ddd; padding: 8px; text-align: center; }
                    th { background-color: #f2f2f2; }
                    .totals { text-align: left; margin-top: 20px; border-top: 1px solid #333; padding-top: 10px; }
                    .totals p { margin: 5px 0; font-size: 1.1em; }
                    .grand-total { font-weight: bold; font-size: 1.3em; }
                    .footer { text-align: center; margin-top: 30px; font-size: 0.9em; color: #666; }
                    .no-print { text-align: center; margin-top: 30px; border-top: 1px dashed #ccc; padding-top: 20px; }
                    .btn { padding: 10px 20px; font-size: 16px; margin: 5px; cursor: pointer; border-radius: 5px; border: none; font-weight: bold; }
                    .btn-print { background-color: #0891b2; color: white; }
                    .btn-close { background-color: #dc2626; color: white; }
                    .btn:hover { opacity: 0.9; }
                    @media print {
                        .no-print { display: none; }
                    }
                </style>
            </head>
            <body>
                <div class="header">
                    <h2>فاتورة مبيعات</h2>
                    <p>${new Date().toLocaleString('ar-EG')}</p>
                </div>
                
                <div class="info">
                    ${customerName ? `<p><strong>العميل:</strong> ${customerName}</p>` : ''}
                    ${receivedBy ? `<p><strong>المستلم:</strong> ${receivedBy}</p>` : ''}
                </div>

                <table>
                    <thead>
                        <tr>
                            <th>الصنف</th>
                            <th>الكمية</th>
                            <th>السعر</th>
                            <th>الإجمالي</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${cart.map(item => `
                            <tr>
                                <td>${item.name}</td>
                                <td>${item.quantity}</td>
                                <td>${item.price.toLocaleString()}</td>
                                <td>${(item.price * item.quantity).toLocaleString()}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>

                <div class="totals">
                    <p>المجموع: ${cartTotal.toLocaleString()} جنيه</p>
                    ${totalOverride.trim() !== '' && Number(totalOverride) !== cartTotal ? 
                        `<p>الإجمالي بعد التعديل: <span class="grand-total">${Number(totalOverride).toLocaleString()} جنيه</span></p>` : 
                        `<p class="grand-total">الإجمالي النهائي: ${cartTotal.toLocaleString()} جنيه</p>`
                    }
                </div>

                <div class="footer">
                    <p>شكراً لتعاملكم معنا</p>
                </div>

                <div class="no-print">
                    <button class="btn btn-print" onclick="window.print()">طباعة الفاتورة</button>
                    <button class="btn btn-close" onclick="window.close()">إغلاق النافذة</button>
                </div>
            </body>
            </html>
        `;

        printWindow.document.write(htmlContent);
        printWindow.document.close();
    };

    const filteredProducts = useMemo(() => {
        const lowercasedTerm = searchTerm.toLowerCase();
        return products.filter(p =>
            (p.name.toLowerCase().includes(lowercasedTerm) || 
             (p.barcode && p.barcode.toLowerCase().includes(lowercasedTerm))) && 
            p.category !== 'inventory_adjustment'
        );
    }, [products, searchTerm]);
    
    const displayedProducts = useMemo(() => filteredProducts.slice(0, displayLimit), [filteredProducts, displayLimit]);


    return (
        <div className="flex flex-col lg:flex-row gap-6 items-start h-full relative">
            <div className="flex-grow flex flex-col w-full pb-20 lg:pb-0">
                <h1 className="text-3xl font-bold mb-6 text-cyan-400">صفحة المبيعات</h1>
                <div className="flex gap-4 mb-6">
                    <input
                        type="text"
                        placeholder="ابحث عن منتج بالاسم أو الباركود..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-1/2 p-3 bg-slate-800 border border-slate-700 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                    />
                    <div className="w-1/2">
                        <input
                            ref={barcodeInputRef}
                            type="text"
                            placeholder="أو أدخل الباركود هنا لإضافته مباشرة"
                            value={barcode}
                            onChange={handleBarcodeChange}
                            className="w-full p-3 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                        />
                    </div>
                </div>
                {filteredProducts.length > 0 ? (
                    <div className="flex-grow">
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
                            {displayedProducts.map(product => (
                                <ProductCard key={product.id} product={product} onClick={addToCart} />
                            ))}
                        </div>
                        <LoadMoreButton 
                            onClick={() => setDisplayLimit(prev => prev + 48)} 
                            remaining={filteredProducts.length - displayedProducts.length} 
                        />
                    </div>
                ) : (
                    <div className="text-center py-16 bg-slate-800 rounded-lg">
                        <p className="text-slate-400">لا توجد منتجات تطابق بحثك.</p>
                    </div>
                )}
            </div>
            
            {/* Cart Section - Sidebar on Desktop, Bottom Sheet on Mobile */}
            <div className={`
                fixed inset-0 z-50 bg-slate-900 flex flex-col p-4 transition-transform duration-300
                lg:static lg:w-96 lg:bg-slate-800 lg:rounded-lg lg:shadow-lg lg:translate-y-0 lg:z-auto lg:h-[calc(100vh-3rem)] lg:sticky lg:top-6
                ${isMobileCartOpen ? 'translate-y-0' : 'translate-y-[100%] lg:translate-y-0'}
            `}>
                <div className="flex justify-between items-center mb-4 lg:hidden border-b border-slate-700 pb-2">
                    <h2 className="text-xl font-bold text-cyan-400">الفاتورة الحالية</h2>
                    <button onClick={() => setIsMobileCartOpen(false)} className="p-2 bg-slate-800 rounded-full text-white"><XIcon /></button>
                </div>

                <div className="hidden lg:block">
                     <h2 className="text-xl font-bold mb-4 border-b border-slate-700 pb-2 text-cyan-400">الفاتورة الحالية</h2>
                </div>

                <div className="flex-grow overflow-y-auto pr-2">
                    {cart.length === 0 ? (
                        <p className="text-slate-400 text-center mt-8">السلة فارغة</p>
                    ) : (
                        <div className="space-y-3">
                           {cart.map(item => (
                                <div key={item.id} className="flex flex-col gap-2 bg-slate-700/50 p-2 rounded-md">
                                    <div className="flex justify-between items-center">
                                        <p className="font-semibold flex-grow break-all">{item.name}</p>
                                        <button onClick={() => removeFromCart(item.id)} className="w-6 h-6 bg-red-600 rounded flex items-center justify-center text-white flex-shrink-0 ml-2">
                                            &times;
                                        </button>
                                    </div>
                                    <div className="flex items-center gap-4 text-sm">
                                        {item.trackingMethod !== 'value' && (
                                            <div className="flex items-center gap-1">
                                                <label htmlFor={`q-${item.id}`} className="text-slate-400">الكمية:</label>
                                                <input
                                                    id={`q-${item.id}`}
                                                    type="number"
                                                    value={item.quantity}
                                                    onChange={(e) => updateCartItem(item.id, 'quantity', Number(e.target.value))}
                                                    className="w-16 p-1 bg-slate-600 border border-slate-500 rounded-md text-center"
                                                    min="1"
                                                />
                                            </div>
                                        )}
                                        <div className="flex items-center gap-1">
                                            <label htmlFor={`p-${item.id}`} className="text-slate-400">{item.trackingMethod === 'value' ? 'المبلغ:' : 'السعر:'}</label>
                                            <input
                                                id={`p-${item.id}`}
                                                type="number"
                                                step="0.01"
                                                value={item.price}
                                                onChange={(e) => updateCartItem(item.id, 'price', Number(e.target.value))}
                                                className="w-24 p-1 bg-slate-600 border border-slate-500 rounded-md text-center"
                                                min="0"
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                <div className="border-t border-slate-700 pt-4 mt-4 flex-shrink-0">
                     <button onClick={() => setManualItemModalOpen(true)} className="w-full mb-3 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md transition-colors">
                        إضافة صنف يدوي
                    </button>
                    <div className="flex justify-between items-center mb-2 text-md">
                        <span className="font-semibold text-slate-400">الإجمالي المحسوب:</span>
                        <span className="font-bold text-slate-400">{formatCurrency(cartTotal)} جنيه</span>
                    </div>
                     <div className="flex justify-between items-center mb-4 text-xl bg-slate-900/50 p-2 rounded-md">
                        <label htmlFor="totalOverride" className="font-bold">الإجمالي النهائي:</label>
                        <input
                            id="totalOverride"
                            type="number"
                            placeholder={formatCurrency(cartTotal)}
                            value={totalOverride}
                            onChange={(e) => setTotalOverride(e.target.value)}
                            className="w-32 p-1 bg-slate-700 border border-slate-600 rounded-md text-center font-bold text-cyan-400"
                            min="0"
                            step="0.01"
                        />
                    </div>
                    <input
                        type="text"
                        placeholder="اسم العميل (للديون فقط)"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        className="w-full p-2 mb-3 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                    />
                    <input
                        type="text"
                        placeholder="اسم المستلم"
                        value={receivedBy}
                        onChange={(e) => setReceivedBy(e.target.value)}
                        className="w-full p-2 mb-3 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                    />
                    <input
                        type="number"
                        step="0.01"
                        placeholder="دفع جزء من المبلغ (للديون)"
                        value={partialPaidAmount}
                        onChange={(e) => setPartialPaidAmount(e.target.value)}
                        className="w-full p-2 mb-3 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                        min="0"
                        max={finalTotal}
                    />
                    <div className="grid grid-cols-2 gap-2 mb-2">
                        <button onClick={() => handleCheckout(false)} disabled={cart.length === 0} className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-md transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed">
                            إتمام البيع
                        </button>
                         <button onClick={() => handleCheckout(true)} disabled={cart.length === 0 || !customerName.trim()} className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-2 px-4 rounded-md transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed">
                            تسجيل كدين
                        </button>
                    </div>
                    <button onClick={handlePrintCart} disabled={cart.length === 0} className="w-full mb-2 bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-md transition-colors disabled:bg-slate-700 disabled:cursor-not-allowed flex items-center justify-center gap-2">
                        <PrinterIcon />
                        طباعة فاتورة
                    </button>
                     <button onClick={() => setCart([])} disabled={cart.length === 0} className="w-full bg-red-600/80 hover:bg-red-700/80 text-white font-bold py-2 px-4 rounded-md transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed">
                        إفراغ السلة
                    </button>
                </div>
            </div>

            {/* Mobile Bottom Bar (Only visible on mobile when cart is closed) */}
             {!isMobileCartOpen && (
                <div className="fixed bottom-0 left-0 right-0 bg-slate-800 border-t border-slate-700 p-4 lg:hidden z-30 flex justify-between items-center shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.3)]">
                     <div className="flex flex-col">
                        <span className="text-xs text-slate-400">{cart.length} أصناف</span>
                        <span className="font-bold text-xl text-cyan-400">{formatCurrency(finalTotal)} ج.م</span>
                     </div>
                     <button
                        onClick={() => setIsMobileCartOpen(true)}
                        className="bg-cyan-600 active:bg-cyan-700 text-white px-6 py-2 rounded-lg font-bold shadow-lg flex items-center gap-2"
                     >
                        <span className="text-lg">عرض الفاتورة</span>
                        <div className="bg-cyan-500 rounded-full w-6 h-6 flex items-center justify-center text-xs">{cart.length}</div>
                     </button>
                </div>
            )}

             <Modal isOpen={valueSaleModal.isOpen} onClose={() => setValueSaleModal({isOpen: false, product: null})} title={`بيع من ${valueSaleModal.product?.name}`}>
                <form onSubmit={handleValueSale} className="space-y-4">
                    <p className="text-sm text-slate-400">الرصيد المتاح: <span className="font-bold text-cyan-400">{formatCurrency(valueSaleModal.product?.quantity ?? 0)} جنيه</span></p>
                    <input 
                        ref={valueSaleAmountRef}
                        name="amount" 
                        type="number" 
                        placeholder="المبلغ المراد بيعه" 
                        required 
                        autoFocus
                        step="0.01"
                        min="0.01"
                        max={valueSaleModal.product?.quantity}
                        className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" 
                    />
                    <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-md transition-colors">إضافة للفاتورة</button>
                </form>
            </Modal>
            <Modal isOpen={isManualItemModalOpen} onClose={() => setManualItemModalOpen(false)} title="إضافة صنف يدوي للفاتورة">
                <form ref={manualItemFormRef} onSubmit={handleAddManualItem} className="space-y-4">
                    <input name="name" type="text" placeholder="اسم الصنف" required autoFocus className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                    <input name="price" type="number" step="0.01" min="0" placeholder="سعر الوحدة" required className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                    <input name="quantity" type="number" min="1" placeholder="الكمية" required defaultValue="1" className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                    <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-md transition-colors">إضافة للفاتورة</button>
                </form>
            </Modal>
        </div>
    );
};

type ReturnCartItem = {
    productId: string;
    productName: string;
    quantity: number;
    price: number;
    maxReturnable: number;
};

const ReturnsPage: React.FC<Pick<AppState, 'invoices' | 'setInvoices' | 'products' | 'setProducts' | 'setManualTransactions' | 'setToastMessage' | 'addDebtLogEntry'>> = ({ invoices, setInvoices, products, setProducts, setManualTransactions, setToastMessage, addDebtLogEntry }) => {
    const [invoiceSearch, setInvoiceSearch] = useState('');
    const [foundInvoice, setFoundInvoice] = useState<Invoice | null>(null);
    const [returnCart, setReturnCart] = useState<ReturnCartItem[]>([]
);
    const [error, setError] = useState('');
    const [discountRatio, setDiscountRatio] = useState(1.0);

    const handleSearchInvoice = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setFoundInvoice(null);
        setReturnCart([]);
        setDiscountRatio(1.0); // Reset on new search
        const invoice = invoices.find(inv => inv.invoiceNumber.toLowerCase() === invoiceSearch.toLowerCase().trim());
        if (invoice) {
            setFoundInvoice(invoice);
            // Calculate and store the discount ratio if the total was overridden
            const originalTotal = invoice.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            if (originalTotal > 0 && Math.abs(originalTotal - invoice.totalAmount) > 0.01) { // Check for meaningful difference
                 setDiscountRatio(invoice.totalAmount / originalTotal);
            }
        } else {
            setError(`لم يتم العثور على فاتورة بالرقم: ${invoiceSearch}`);
        }
    };

    const addToReturnCart = (item: InvoiceItem) => {
        const returnableQty = item.quantity;
        if (returnableQty <= 0) {
            setToastMessage('هذا الصنف تم إرجاعه بالكامل بالفعل.');
            return;
        }

        setReturnCart(prevCart => {
            const existingItem = prevCart.find(cartItem => cartItem.productId === item.productId);
            if (existingItem) {
                return prevCart;
            } else {
                return [...prevCart, {
                    productId: item.productId,
                    productName: item.productName,
                    quantity: returnableQty,
                    price: item.price * discountRatio, // Apply the ratio here to get the actual sale price
                    maxReturnable: returnableQty
                }];
            }
        });
    };

    const updateReturnCartQuantity = (productId: string, newQuantity: number) => {
        setReturnCart(prevCart => {
            const itemToUpdate = prevCart.find(item => item.productId === productId);
            if (!itemToUpdate) return prevCart;

            if (newQuantity <= 0) {
                return prevCart.filter(item => item.productId !== productId);
            }
            if (newQuantity > itemToUpdate.maxReturnable) {
                setToastMessage(`الكمية القصوى المتاحة للإرجاع هي ${itemToUpdate.maxReturnable}`);
                return prevCart.map(item =>
                    item.productId === productId ? { ...item, quantity: itemToUpdate.maxReturnable } : item
                );
            }
            return prevCart.map(item =>
                item.productId === productId ? { ...item, quantity: newQuantity } : item
            );
        });
    };
    
    const returnTotal = useMemo(() => returnCart.reduce((total, item) => total + (item.price * item.quantity), 0), [returnCart]);

    const handleConfirmReturn = () => {
        if (returnCart.length === 0 || !foundInvoice) return;

        // 1. Handle financial transactions and logging based on ORIGINAL invoice state
        let toastMessage = '';
        if (foundInvoice.status === 'debt') {
            const debtAmount = foundInvoice.totalAmount - foundInvoice.paidAmount;
            const amountToCredit = Math.min(returnTotal, debtAmount);
            const cashRefundAmount = returnTotal - amountToCredit;

            if (amountToCredit > 0) {
                addDebtLogEntry({
                    action: 'return',
                    details: `تخفيض دين بقيمة ${formatCurrency(amountToCredit)} من فاتورة ${foundInvoice.invoiceNumber}`,
                    invoiceNumber: foundInvoice.invoiceNumber, customerName: foundInvoice.customerName, amount: amountToCredit,
                });
                toastMessage += `تم تخفيض الدين بـ ${formatCurrency(amountToCredit)}. `;
            }
            
            if (cashRefundAmount > 0) {
                const newTransaction: ManualTransaction = {
                    id: Date.now().toString(), date: new Date().toISOString().split('T')[0], type: 'withdrawal',
                    description: `مرتجع نقدي (بعد تغطية الدين) من فاتورة ${foundInvoice.invoiceNumber}`,
                    amount: cashRefundAmount,
                };
                setManualTransactions(prev => [newTransaction, ...prev]);
                toastMessage += `استرداد نقدي ${formatCurrency(cashRefundAmount)}.`;
            }
        } else { // 'paid' invoice
            const newTransaction: ManualTransaction = {
                id: Date.now().toString(), date: new Date().toISOString().split('T')[0], type: 'withdrawal',
                description: `مرتجع من فاتورة ${foundInvoice.invoiceNumber} للعميل ${foundInvoice.customerName}`,
                amount: returnTotal,
            };
            setManualTransactions(prev => [newTransaction, ...prev]);
            toastMessage = `تم تسجيل المرتجع النقدي بمبلغ ${formatCurrency(returnTotal)} بنجاح.`;
        }

        // 2. Update product stock/value
        setProducts(prevProducts => {
            const newProducts = [...prevProducts];
            returnCart.forEach(cartItem => {
                const productIndex = newProducts.findIndex(p => p.id === cartItem.productId);
                if (productIndex > -1) {
                    const product = newProducts[productIndex];
                    if ((product.trackingMethod ?? 'quantity') === 'value') {
                        product.quantity += cartItem.price * cartItem.quantity;
                    } else {
                        product.quantity += cartItem.quantity;
                    }
                } else {
                    newProducts.push({
                       id: cartItem.productId, name: cartItem.productName, category: 'مرتجعات',
                       price: cartItem.price, quantity: cartItem.quantity, trackingMethod: 'quantity'
                    });
                }
            });
            return newProducts;
        });

        // 3. Update the Invoice itself
        setInvoices(prevInvoices => {
            return prevInvoices.map(inv => {
                if (inv.id === foundInvoice.id) {
                    // Modify items: reduce quantity or remove
                    const newItems = inv.items.map(item => {
                        const returnedItem = returnCart.find(cartItem => cartItem.productId === item.productId);
                        if (returnedItem) {
                            return { ...item, quantity: item.quantity - returnedItem.quantity };
                        }
                        return item;
                    }).filter(item => item.quantity > 0);

                    // Recalculate financial state
                    const oldPaidAmount = inv.paidAmount;
                    const oldDebt = inv.totalAmount - oldPaidAmount;
                    const cashToRefund = Math.max(0, returnTotal - oldDebt);
                    
                    const newPaidAmount = oldPaidAmount - cashToRefund;
                    const newTotalAmount = inv.totalAmount - returnTotal;
                    
                    const newTotalCostOfGoods = newItems.reduce((cost, item) => {
                        const itemCost = item.costPrice === undefined ? item.price : item.costPrice;
                        return cost + (itemCost * item.quantity);
                    }, 0);
                    const newTotalProfit = newTotalAmount - newTotalCostOfGoods;
                    
                    const newStatus = newTotalAmount <= newPaidAmount ? 'paid' : 'debt';

                    return {
                        ...inv,
                        items: newItems,
                        totalAmount: newTotalAmount,
                        paidAmount: newPaidAmount,
                        totalProfit: newTotalProfit,
                        status: newStatus
                    };
                }
                return inv;
            });
        });

        setToastMessage(toastMessage.trim() || 'تمت معالجة المرتجع بنجاح.');
        
        // 4. Cleanup UI state
        setInvoiceSearch('');
        setFoundInvoice(null);
        setReturnCart([]);
        setError('');
    };


    return (
        <div className="flex flex-col lg:flex-row gap-6 items-start">
            <div className="flex-grow w-full">
                <h1 className="text-3xl font-bold mb-6 text-cyan-400">صفحة المرتجعات</h1>
                <form onSubmit={handleSearchInvoice} className="flex gap-2 mb-6">
                    <input
                        type="text"
                        placeholder="ابحث برقم الفاتورة..."
                        value={invoiceSearch}
                        onChange={(e) => setInvoiceSearch(e.target.value)}
                        className="w-full p-3 bg-slate-800 border border-slate-700 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                    />
                    <button type="submit" className="bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-6 rounded-md transition-colors">
                        بحث
                    </button>
                </form>

                {error && <p className="text-red-400 text-center p-4 bg-red-900/50 rounded-md">{error}</p>}
                
                {foundInvoice && (
                    <div className="bg-slate-800 rounded-lg shadow-lg p-6 overflow-x-auto">
                        <h2 className="text-xl font-bold text-cyan-300 mb-4">تفاصيل الفاتورة: {foundInvoice.invoiceNumber}</h2>
                         <div className="mb-4 text-slate-300">
                            <p><span className="font-semibold text-slate-400">العميل:</span> {foundInvoice.customerName}</p>
                            {foundInvoice.receivedBy && (
                                <p><span className="font-semibold text-slate-400">المستلم:</span> {foundInvoice.receivedBy}</p>
                            )}
                            <p><span className="font-semibold text-slate-400">التاريخ:</span> {foundInvoice.date}</p>
                            <p><span className="font-semibold text-slate-400">الحالة:</span> <span className={`font-bold ${foundInvoice.status === 'paid' ? 'text-green-400' : 'text-red-400'}`}>{foundInvoice.status === 'paid' ? 'مدفوعة' : 'دين'}</span></p>
                         </div>
                         <table className="w-full text-right">
                            <thead className="bg-slate-700">
                                <tr>
                                    <th className="p-3">المنتج</th>
                                    <th className="p-3">الكمية المباعة</th>
                                    <th className="p-3">إجراء</th>
                                </tr>
                            </thead>
                            <tbody>
                                {foundInvoice.items.map(item => {
                                    const returnableQty = item.quantity;
                                    const isInReturnCart = returnCart.some(cartItem => cartItem.productId === item.productId);
                                    return (
                                        <tr key={item.productId} className="border-b border-slate-700 last:border-b-0">
                                            <td className="p-3 font-semibold">{item.productName}</td>
                                            <td className="p-3 font-bold text-cyan-400">{returnableQty}</td>
                                            <td className="p-3">
                                                <button 
                                                    onClick={() => addToReturnCart(item)} 
                                                    disabled={returnableQty <= 0 || isInReturnCart}
                                                    className="bg-green-600 hover:bg-green-700 text-white font-bold py-1 px-3 rounded-md text-sm transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed"
                                                >
                                                    {isInReturnCart ? 'مضاف' : 'إضافة للإرجاع'}
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
            <div className="w-full lg:w-96 bg-slate-800 rounded-lg shadow-lg flex flex-col p-4 lg:sticky lg:top-6">
                <h2 className="text-xl font-bold mb-4 border-b border-slate-700 pb-2 text-cyan-400">سلة المرتجعات</h2>
                <div className="flex-grow overflow-y-auto pr-2 max-h-60 lg:max-h-[60vh]">
                    {returnCart.length === 0 ? (
                        <p className="text-slate-400 text-center mt-8">السلة فارغة</p>
                    ) : (
                        <div className="space-y-3">
                            {returnCart.map(item => (
                                <div key={item.productId} className="flex justify-between items-center bg-slate-700/50 p-2 rounded-md">
                                    <div>
                                        <p className="font-semibold">{item.productName}</p>
                                        <p className="text-sm text-slate-400">{formatCurrency(item.price)} جنيه</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => updateReturnCartQuantity(item.productId, item.quantity - 1)} className="w-6 h-6 bg-slate-600 rounded">-</button>
                                        <span>{item.quantity}</span>
                                        <button onClick={() => updateReturnCartQuantity(item.productId, item.quantity + 1)} className="w-6 h-6 bg-slate-600 rounded">+</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                <div className="border-t border-slate-700 pt-4 mt-4">
                    <div className="flex justify-between items-center mb-4 text-lg">
                        <span className="font-semibold">إجمالي المرتجع:</span>
                        <span className="font-bold text-red-400">{formatCurrency(returnTotal)} جنيه</span>
                    </div>
                    <button onClick={handleConfirmReturn} disabled={returnCart.length === 0} className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed">
                        تأكيد الإرجاع
                    </button>
                </div>
            </div>
        </div>
    );
};

const InventoryPage: React.FC<Omit<AppState, 'addDebtLogEntry' | 'invoices' | 'setInvoices' | 'debtLog' | 'setDebtLog' | 'cart' | 'setCart' | 'soundSettings' | 'setSoundSettings' | 'cartonsToOrder' | 'setCartonsToOrder' | 'autoDownloadBackupConfig' | 'setAutoDownloadBackupConfig'>> = ({ products, setProducts, setToastMessage, setManualTransactions }) => {
    // ... existing state and effects ...
    const [isAddModalOpen, setAddModalOpen] = useState(false);
    const [isEditModalOpen, setEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
    const [isStockModalOpen, setStockModalOpen] = useState(false);
    const [stockModalMode, setStockModalMode] = useState<'add' | 'deduct'>('add');
    const [isAdjustmentModalOpen, setAdjustmentModalOpen] = useState(false);
    const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
    const [newProductTrackingMethod, setNewProductTrackingMethod] = useState<'quantity' | 'value'>('quantity');
    const newProductFormRef = useRef<HTMLFormElement>(null);
    const editProductFormRef = useRef<HTMLFormElement>(null);
    const stockUpdateFormRef = useRef<HTMLFormElement>(null);
    const adjustmentFormRef = useRef<HTMLFormElement>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [displayLimit, setDisplayLimit] = useState(50);

    useEffect(() => {
        setDisplayLimit(50);
    }, [searchTerm]);

    const totalInventoryValue = useMemo(() => products.reduce((total, product) => {
        if ((product.trackingMethod ?? 'quantity') === 'value') {
            return total + product.quantity;
        }
        if (product.category === 'inventory_adjustment') {
             return total + product.price; // price is negative for adjustments
        }
        return total + ((product.costPrice || 0) * product.quantity);
    }, 0), [products]);

    const expectedProfit = useMemo(() => products.reduce((profit, product) => {
        if ((product.trackingMethod ?? 'quantity') !== 'quantity' || product.costPrice === undefined) {
            return profit;
        }
        return profit + ((product.price - product.costPrice) * product.quantity);
    }, 0), [products]);

    const totalItemsCount = useMemo(() => products.filter(p => p.category !== 'inventory_adjustment' && (p.trackingMethod ?? 'quantity') === 'quantity').reduce((total, product) => total + product.quantity, 0), [products]);

    const filteredProducts = useMemo(() => {
        const regularProducts = products.filter(p => p.category !== 'inventory_adjustment');
        if (!searchTerm) return regularProducts;
        const lowercasedTerm = searchTerm.toLowerCase();
        return regularProducts.filter(p =>
            p.name.toLowerCase().includes(lowercasedTerm) ||
            p.category.toLowerCase().includes(lowercasedTerm) ||
            (p.barcode && p.barcode.toLowerCase().includes(lowercasedTerm))
        );
    }, [products, searchTerm]);
    
    const displayedProducts = useMemo(() => filteredProducts.slice(0, displayLimit), [filteredProducts, displayLimit]);

    const handleAddProduct = (e: React.FormEvent) => {
        e.preventDefault();
        const formData = new FormData(newProductFormRef.current!);
        const trackingMethod = formData.get('trackingMethod') as 'quantity' | 'value';
    
        const name = formData.get('name') as string;
        const barcode = formData.get('barcode') as string;
        const category = formData.get('category') as string;
        const quantityInput = formData.get('quantity') as string;
        
        if (barcode.trim() && products.some(p => p.barcode === barcode.trim())) {
            setToastMessage("هذا الباركود مسجل بالفعل لمنتج آخر.");
            return;
        }
    
        if (!name.trim() || !category.trim() || quantityInput.trim() === '') {
            setToastMessage("يرجى ملء اسم المنتج والفئة والكمية.");
            return;
        }
        const quantity = Number(quantityInput);
        if (isNaN(quantity)) {
            setToastMessage("الكمية المدخلة غير صحيحة.");
            return;
        }
    
        if (trackingMethod === 'value') {
            const newProduct: Product = {
                id: Date.now().toString(), name, barcode: barcode || undefined, category, quantity, price: 0, trackingMethod: 'value',
            };
            setProducts(prev => [newProduct, ...prev]);
            setToastMessage(`تم إضافة المنتج: ${newProduct.name}`);
            setAddModalOpen(false);
            return;
        }
    
        // Logic for quantity-based products
        const priceInput = formData.get('price') as string;
        if (priceInput.trim() === '') {
            setToastMessage("يرجى إدخال سعر البيع.");
            return;
        }
        const price = Number(priceInput);
        if (isNaN(price)) {
            setToastMessage("يرجى إدخال سعر بيع صحيح.");
            return;
        }
    
        const minQtyValue = formData.get('minQuantity') as string;
        const pricePerCarton = Number(formData.get('pricePerCarton'));
        const boxesPerCarton = Number(formData.get('boxesPerCarton'));
        const piecesPerBox = Number(formData.get('piecesPerBox'));
        const manualCostPriceInput = formData.get('costPrice') as string;
        let costPrice = 0;
        let isCostPriceSet = false;
    
        if (pricePerCarton > 0 && boxesPerCarton > 0 && piecesPerBox > 0) {
            costPrice = pricePerCarton / (boxesPerCarton * piecesPerBox);
            isCostPriceSet = true;
        } else if (manualCostPriceInput.trim() !== '') {
            costPrice = Number(manualCostPriceInput);
            if (isNaN(costPrice)) {
                setToastMessage("سعر التكلفة اليدوي غير صحيح.");
                return;
            }
            isCostPriceSet = true;
        }
    
        if (!isCostPriceSet) {
            setToastMessage('يرجى إدخال بيانات الكرتونة لحساب التكلفة تلقائياً، أو إدخال السعر يدوياً.');
            return;
        }
    
        const newProduct: Product = {
            id: Date.now().toString(),
            name,
            barcode: barcode || undefined,
            category,
            price,
            costPrice,
            quantity,
            minQuantity: minQtyValue ? Number(minQtyValue) : undefined,
            trackingMethod: 'quantity',
            pricePerCarton: pricePerCarton > 0 ? pricePerCarton : undefined,
            boxesPerCarton: boxesPerCarton > 0 ? boxesPerCarton : undefined,
            piecesPerBox: piecesPerBox > 0 ? piecesPerBox : undefined,
        };
        setProducts(prev => [newProduct, ...prev]);
        setToastMessage(`تم إضافة المنتج: ${newProduct.name}`);
        setAddModalOpen(false);
    };

    const openEditModal = (product: Product) => {
        setSelectedProduct(product);
        setEditModalOpen(true);
    };

    const handleEditProduct = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedProduct) return;
        const formData = new FormData(editProductFormRef.current!);
        const trackingMethod = selectedProduct.trackingMethod ?? 'quantity';
    
        const name = formData.get('name') as string;
        const barcode = formData.get('barcode') as string;
        const category = formData.get('category') as string;
        
        if (barcode.trim() && products.some(p => p.id !== selectedProduct.id && p.barcode === barcode.trim())) {
            setToastMessage("هذا الباركود مسجل بالفعل لمنتج آخر.");
            return;
        }
    
        if (!name.trim() || !category.trim()) {
            setToastMessage("يرجى ملء اسم المنتج والفئة.");
            return;
        }
    
        let costPrice: number | undefined = selectedProduct.costPrice;
        let price = selectedProduct.price;
        const minQtyValue = formData.get('minQuantity') as string;
        let pricePerCarton: number | undefined = selectedProduct.pricePerCarton;
        let boxesPerCarton: number | undefined = selectedProduct.boxesPerCarton;
        let piecesPerBox: number | undefined = selectedProduct.piecesPerBox;
    
        if (trackingMethod === 'quantity') {
            const priceInput = formData.get('price') as string;
            if (priceInput.trim() === '') {
                setToastMessage("يرجى إدخال سعر البيع.");
                return;
            }
            price = Number(priceInput);
            if (isNaN(price)) {
                setToastMessage("يرجى إدخال سعر بيع صحيح.");
                return;
            }
    
            pricePerCarton = Number(formData.get('pricePerCarton'));
            boxesPerCarton = Number(formData.get('boxesPerCarton'));
            piecesPerBox = Number(formData.get('piecesPerBox'));
            const manualCostPriceInput = formData.get('costPrice') as string;
            let isCostPriceSet = false;
    
            if (pricePerCarton > 0 && boxesPerCarton > 0 && piecesPerBox > 0) {
                costPrice = pricePerCarton / (boxesPerCarton * piecesPerBox);
                isCostPriceSet = true;
            } else if (manualCostPriceInput.trim() !== '') {
                costPrice = Number(manualCostPriceInput);
                if (isNaN(costPrice)) {
                    setToastMessage("سعر التكلفة اليدوي غير صحيح.");
                    return;
                }
                isCostPriceSet = true;
            }
    
            if (!isCostPriceSet) {
                setToastMessage('يرجى إدخال بيانات الكرتونة لحساب التكلفة تلقائياً، أو إدخال السعر يدوياً.');
                return;
            }
        }
    
        const updatedProduct: Product = {
            ...selectedProduct,
            name,
            barcode: barcode || undefined,
            category,
            price: trackingMethod === 'value' ? 0 : price,
            costPrice: trackingMethod === 'quantity' ? costPrice : undefined,
            minQuantity: trackingMethod === 'quantity' && minQtyValue ? Number(minQtyValue) : undefined,
            pricePerCarton: trackingMethod === 'quantity' && pricePerCarton > 0 ? pricePerCarton : undefined,
            boxesPerCarton: trackingMethod === 'quantity' && boxesPerCarton > 0 ? boxesPerCarton : undefined,
            piecesPerBox: trackingMethod === 'quantity' && piecesPerBox > 0 ? piecesPerBox : undefined,
        };
        setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
        setToastMessage(`تم تعديل المنتج: ${updatedProduct.name}`);
        setEditModalOpen(false);
    };

    const openDeleteModal = (product: Product) => {
        setSelectedProduct(product);
        setDeleteModalOpen(true);
    };

    const handleDeleteProduct = () => {
        if (!selectedProduct) return;
        setProducts(prev => prev.filter(p => p.id !== selectedProduct.id));
        setToastMessage(`تم حذف المنتج: ${selectedProduct.name}`);
        setDeleteModalOpen(false);
    };
    
    const handleStockUpdate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedProduct) return;
        const formData = new FormData(stockUpdateFormRef.current!);
        const quantityToUpdate = Number(formData.get('quantity'));

        if (quantityToUpdate <= 0) {
            setToastMessage("الكمية يجب أن تكون أكبر من صفر.");
            return;
        }

        if (stockModalMode === 'deduct' && quantityToUpdate > selectedProduct.quantity) {
             setToastMessage(`لا يمكن خصم كمية أكبر من المتاح (${selectedProduct.quantity}).`);
             return;
        }
        
        setProducts(prev => prev.map(p => {
            if (p.id === selectedProduct.id) {
                const newQuantity = stockModalMode === 'add'
                    ? p.quantity + quantityToUpdate
                    : p.quantity - quantityToUpdate;
                return { ...p, quantity: newQuantity };
            }
            return p;
        }));
        
        const actionText = stockModalMode === 'add' ? 'إضافة' : 'خصم';
        
        setToastMessage(`تم ${actionText} مخزون: ${selectedProduct.name}`);
        setStockModalOpen(false);
    };

    const openStockModal = (product: Product, mode: 'add' | 'deduct') => {
        setSelectedProduct(product);
        setStockModalMode(mode);
        setStockModalOpen(true);
    };
    
    const handleDeductValue = (e: React.FormEvent) => {
        e.preventDefault();
        if (!adjustmentFormRef.current) return;
    
        const formData = new FormData(adjustmentFormRef.current);
        const amount = Number(formData.get('amount'));
        const description = formData.get('description') as string;
    
        if (amount <= 0) {
            setToastMessage("المبلغ يجب أن يكون أكبر من صفر.");
            return;
        }
    
        const newAdjustmentProduct: Product = {
            id: `adj-${Date.now().toString()}`,
            name: `خصم قيمة: ${description}`,
            category: 'inventory_adjustment',
            price: -amount,
            quantity: 1,
        };
        setProducts(prev => [newAdjustmentProduct, ...prev]);
    
        const newTransaction: ManualTransaction = {
            id: `adj-trx-${Date.now().toString()}`,
            date: new Date().toISOString().split('T')[0],
            type: 'withdrawal',
            description: `خصم قيمة من المخزون: ${description}`,
            amount: amount,
        };
        setManualTransactions(prev => [newTransaction, ...prev]);
        
        setToastMessage(`تم خصم مبلغ ${formatCurrency(amount)} من قيمة المخزون.`);
        setAdjustmentModalOpen(false);
    };

    return (
        <div>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <h1 className="text-3xl font-bold text-cyan-400">صفحة المخازن</h1>
                <div className="flex gap-2 w-full md:w-auto">
                    <button onClick={() => setAdjustmentModalOpen(true)} className="flex-1 md:flex-none justify-center items-center bg-amber-600 hover:bg-amber-700 text-white font-bold py-2 px-4 rounded-md transition-colors whitespace-nowrap">
                        خصم قيمة
                    </button>
                    <button onClick={() => { setNewProductTrackingMethod('quantity'); setAddModalOpen(true); }} className="flex-1 md:flex-none justify-center items-center bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-md transition-colors whitespace-nowrap flex gap-1">
                        <PlusIcon />
                        إضافة منتج
                    </button>
                </div>
            </div>
            
            <div className="mb-6">
                <input
                    type="text"
                    placeholder="ابحث بالاسم أو الفئة أو الباركود..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full p-3 bg-slate-800 border border-slate-700 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-6">
                <div className="bg-slate-800 rounded-lg shadow-lg p-6">
                    <h2 className="text-lg text-slate-400">قيمة المخزون (بالتكلفة)</h2>
                    <p className="text-3xl font-bold text-green-400">{formatCurrency(totalInventoryValue)} جنيه</p>
                </div>
                 <div className="bg-slate-800 rounded-lg shadow-lg p-6">
                    <h2 className="text-lg text-slate-400">الربح المتوقع من المخزون</h2>
                    <p className="text-3xl font-bold text-teal-400">{formatCurrency(expectedProfit)} جنيه</p>
                </div>
                 <div className="bg-slate-800 rounded-lg shadow-lg p-6">
                    <h2 className="text-lg text-slate-400">إجمالي عدد القطع</h2>
                    <p className="text-3xl font-bold text-cyan-400">{totalItemsCount.toLocaleString('en-US')}</p>
                </div>
                <div className="bg-slate-800 rounded-lg shadow-lg p-6">
                    <h2 className="text-lg text-slate-400">عدد المنتجات الفريدة</h2>
                    <p className="text-3xl font-bold text-blue-400">{products.filter(p => p.category !== 'inventory_adjustment').length}</p>
                </div>
            </div>

            <div className="bg-slate-800 rounded-lg shadow-lg overflow-x-auto">
                <table className="w-full text-right">
                    <thead className="bg-slate-700">
                        <tr>
                            <th className="p-4 whitespace-nowrap">المنتج</th>
                            <th className="p-4 whitespace-nowrap">الباركود</th>
                            <th className="p-4 whitespace-nowrap">الفئة</th>
                            <th className="p-4 whitespace-nowrap">سعر الكرتونة</th>
                            <th className="p-4 whitespace-nowrap">علب بالكرتونة</th>
                            <th className="p-4 whitespace-nowrap">قطع بالعلبة</th>
                            <th className="p-4 whitespace-nowrap">سعر التكلفة</th>
                            <th className="p-4 whitespace-nowrap">سعر البيع</th>
                            <th className="p-4 whitespace-nowrap">الكمية / القيمة</th>
                            <th className="p-4 whitespace-nowrap">الحد الأدنى</th>
                            <th className="p-4 whitespace-nowrap">إجراءات</th>
                        </tr>
                    </thead>
                    <tbody>
                        {displayedProducts.length > 0 ? displayedProducts.map(product => {
                            const trackingMethod = product.trackingMethod ?? 'quantity';
                            const isLowStock = trackingMethod === 'quantity' && ((product.minQuantity !== undefined && product.quantity <= product.minQuantity) || product.quantity === 0);
                            return (
                                <tr key={product.id} className={`border-b border-slate-700 last:border-b-0 hover:bg-slate-700/50 ${isLowStock ? 'bg-red-900/40' : ''}`}>
                                    <td className="p-4 font-semibold whitespace-nowrap">{product.name}</td>
                                    <td className="p-4 text-slate-400 font-mono whitespace-nowrap">{product.barcode || '---'}</td>
                                    <td className="p-4 text-slate-400 whitespace-nowrap">{product.category}</td>
                                    <td className="p-4 text-slate-400 whitespace-nowrap">{product.pricePerCarton ? `${formatCurrency(product.pricePerCarton)}` : '---'}</td>
                                    <td className="p-4 text-slate-400 whitespace-nowrap">{product.boxesPerCarton || '---'}</td>
                                    <td className="p-4 text-slate-400 whitespace-nowrap">{product.piecesPerBox || '---'}</td>
                                    <td className="p-4 text-amber-400 whitespace-nowrap">{trackingMethod === 'quantity' ? `${formatCurrency(product.costPrice || 0)} جنيه` : '---'}</td>
                                    <td className="p-4 whitespace-nowrap">{trackingMethod === 'quantity' ? `${formatCurrency(product.price)} جنيه` : <span className="text-amber-300 font-semibold">بالقيمة</span>}</td>
                                    <td className="p-4 whitespace-nowrap">
                                        <div className="flex items-center">
                                            {trackingMethod === 'quantity' ? (
                                                <span className={`px-3 py-1 text-sm rounded-full font-semibold ${
                                                    isLowStock
                                                    ? 'bg-red-500/20 text-red-300'
                                                    : product.quantity > 5 ? 'bg-green-500/20 text-green-300'
                                                    : 'bg-yellow-500/20 text-yellow-300'
                                                }`}>
                                                    {product.quantity}
                                                </span>
                                            ) : (
                                                <span className="font-bold text-green-300">{formatCurrency(product.quantity)} جنيه</span>
                                            )}
                                            {isLowStock && <WarningIcon />}
                                        </div>
                                    </td>
                                    <td className="p-4 text-slate-400 whitespace-nowrap">{trackingMethod === 'quantity' ? (product.minQuantity ?? 'غير محدد') : '---'}</td>
                                    <td className="p-4 whitespace-nowrap">
                                        <div className="flex items-center gap-2">
                                            <button onClick={() => openStockModal(product, 'add')} className="bg-green-600 hover:bg-green-500 text-white font-bold py-1 px-3 rounded-md transition-colors text-sm whitespace-nowrap">
                                                {trackingMethod === 'quantity' ? 'إضافة' : '+ رصيد'}
                                            </button>
                                            <button onClick={() => openStockModal(product, 'deduct')} className="bg-amber-600 hover:bg-amber-500 text-white font-bold py-1 px-3 rounded-md transition-colors text-sm whitespace-nowrap">
                                                {trackingMethod === 'quantity' ? 'خصم' : '- رصيد'}
                                            </button>
                                            <button onClick={() => openEditModal(product)} title="تعديل المنتج" className="p-2 bg-blue-600/80 hover:bg-blue-700/80 text-white rounded-md transition-colors">
                                                <PencilIcon />
                                            </button>
                                            <button onClick={() => openDeleteModal(product)} title="حذف المنتج" className="p-2 bg-red-600/80 hover:bg-red-700/80 text-white rounded-md transition-colors">
                                                <TrashIcon />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )
                        }) : null}
                    </tbody>
                </table>
                 {filteredProducts.length === 0 && (
                    <div className="text-center py-8 text-slate-400">
                        {searchTerm ? 'لا توجد منتجات تطابق بحثك.' : 'المخزون فارغ. قم بإضافة منتجات جديدة.'}
                    </div>
                )}
            </div>
            <LoadMoreButton onClick={() => setDisplayLimit(prev => prev + 50)} remaining={filteredProducts.length - displayedProducts.length} />

            <Modal isOpen={isAddModalOpen} onClose={() => setAddModalOpen(false)} title="إضافة منتج جديد">
                {/* ... existing form ... */}
                <form ref={newProductFormRef} onSubmit={handleAddProduct} className="space-y-4">
                    <input name="name" type="text" placeholder="اسم المنتج" className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                    <input name="barcode" type="text" placeholder="الباركود (اختياري)" className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                    <input name="category" type="text" placeholder="الفئة" className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                    <div>
                        <label className="block text-sm font-medium text-slate-300 mb-2">طريقة التتبع</label>
                        <select name="trackingMethod" value={newProductTrackingMethod} onChange={(e) => setNewProductTrackingMethod(e.target.value as any)} className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none">
                            <option value="quantity">بالكمية</option>
                            <option value="value">بالقيمة</option>
                        </select>
                    </div>

                    {newProductTrackingMethod === 'quantity' ? (
                        <>
                           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <input name="pricePerCarton" type="number" step="0.01" placeholder="سعر الكرتونة" className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                                <input name="boxesPerCarton" type="number" placeholder="علب بالكرتونة" className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                                <input name="piecesPerBox" type="number" placeholder="قطع بالعلبة" className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                           </div>
                           <p className="text-xs text-center text-slate-400 -mt-2">أدخل بيانات الكرتونة ليتم حساب سعر التكلفة تلقائياً، أو أدخله يدوياً.</p>
                           <input name="costPrice" type="number" step="0.01" placeholder="سعر التكلفة (للقطعة)" className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                           <input name="price" type="number" step="0.01" placeholder="سعر البيع" className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                           <input name="quantity" type="number" placeholder="الكمية" className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                           <input name="minQuantity" type="number" placeholder="الحد الأدنى للكمية (اختياري)" className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                        </>
                    ) : (
                         <input name="quantity" type="number" step="0.01" placeholder="القيمة الابتدائية (الرصيد)" className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                    )}
                   
                    <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-md transition-colors">إضافة</button>
                </form>
            </Modal>

            {/* ... other modals ... */}
            <Modal isOpen={isEditModalOpen} onClose={() => setEditModalOpen(false)} title={`تعديل بيانات ${selectedProduct?.name}`}>
                {selectedProduct && <form ref={editProductFormRef} onSubmit={handleEditProduct} className="space-y-4">
                     <p className="text-sm bg-slate-700/50 p-2 rounded-md">نوع التتبع: <span className="font-bold text-cyan-300">{(selectedProduct.trackingMethod ?? 'quantity') === 'quantity' ? 'بالكمية' : 'بالقيمة'}</span> (لا يمكن تغييره)</p>
                    <input name="name" type="text" placeholder="اسم المنتج" defaultValue={selectedProduct.name} className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                    <input name="barcode" type="text" placeholder="الباركود (اختياري)" defaultValue={selectedProduct.barcode ?? ''} className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                    <input name="category" type="text" placeholder="الفئة" defaultValue={selectedProduct.category} className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                    {(selectedProduct.trackingMethod ?? 'quantity') === 'quantity' && (
                        <>
                             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <input name="pricePerCarton" type="number" step="0.01" placeholder="سعر الكرتونة" defaultValue={selectedProduct.pricePerCarton ?? ''} className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                                <input name="boxesPerCarton" type="number" placeholder="علب بالكرتونة" defaultValue={selectedProduct.boxesPerCarton ?? ''} className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                                <input name="piecesPerBox" type="number" placeholder="قطع بالعلبة" defaultValue={selectedProduct.piecesPerBox ?? ''} className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                             </div>
                            <p className="text-xs text-center text-slate-400 -mt-2">أدخل بيانات الكرتونة ليتم حساب سعر التكلفة تلقائياً، أو أدخله يدوياً.</p>
                             <input name="costPrice" type="number" step="0.01" placeholder="سعر التكلفة" defaultValue={selectedProduct.costPrice ?? ''} className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                             <input name="price" type="number" step="0.01" placeholder="سعر البيع" defaultValue={selectedProduct.price} className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                             <input name="minQuantity" type="number" placeholder="الحد الأدنى للكمية (اختياري)" defaultValue={selectedProduct.minQuantity ?? ''} className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                        </>
                    )}
                    <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-md transition-colors">حفظ التعديلات</button>
                </form>}
            </Modal>
            
            <Modal isOpen={isDeleteModalOpen} onClose={() => setDeleteModalOpen(false)} title={`حذف المنتج ${selectedProduct?.name}`}>
                <div className="space-y-6">
                    <p className="text-slate-300">هل أنت متأكد أنك تريد حذف هذا المنتج؟ لا يمكن التراجع عن هذا الإجراء.</p>
                    <div className="flex justify-end gap-4">
                        <button onClick={() => setDeleteModalOpen(false)} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-md transition-colors">إلغاء</button>
                        <button onClick={handleDeleteProduct} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition-colors">نعم، حذف</button>
                    </div>
                </div>
            </Modal>

            <Modal isOpen={isStockModalOpen} onClose={() => setStockModalOpen(false)} title={`${stockModalMode === 'add' ? 'إضافة' : 'خصم'} ${ (selectedProduct?.trackingMethod ?? 'quantity') === 'quantity' ? 'مخزون' : 'رصيد'} لـ ${selectedProduct?.name}`}>
                <form ref={stockUpdateFormRef} onSubmit={handleStockUpdate} className="space-y-4">
                    <input 
                        name="quantity" 
                        type="number" 
                        step="any"
                        min="0.01"
                        placeholder={
                            (selectedProduct?.trackingMethod ?? 'quantity') === 'quantity'
                                ? `الكمية المراد ${stockModalMode === 'add' ? 'إضافتها' : 'خصمها'}`
                                : `المبلغ المراد ${stockModalMode === 'add' ? 'إضافته' : 'خصمه'}`
                        } 
                        required 
                        autoFocus
                        className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" 
                    />
                    <button type="submit" className={`w-full text-white font-bold py-2 px-4 rounded-md transition-colors ${stockModalMode === 'add' ? 'bg-cyan-600 hover:bg-cyan-700' : 'bg-amber-600 hover:bg-amber-700'}`}>
                         {stockModalMode === 'add' ? 'تحديث المخزون' : 'تنفيذ الخصم'}
                    </button>
                </form>
            </Modal>

            <Modal isOpen={isAdjustmentModalOpen} onClose={() => setAdjustmentModalOpen(false)} title="خصم قيمة من المخزون">
                <form ref={adjustmentFormRef} onSubmit={handleDeductValue} className="space-y-4">
                    <p className="text-sm text-slate-400">سيؤدي هذا الإجراء إلى إنشاء خصم مالي مباشر من القيمة الإجمالية للمخزون، وسيتم تسجيله كعملية سحب من الخزنة.</p>
                    <input name="amount" type="number" step="0.01" min="0.01" placeholder="المبلغ المراد خصمه" required className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                    <input name="description" type="text" placeholder="السبب (مثال: بضاعة تالفة، فرق جرد)" required className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                    <button type="submit" className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-2 px-4 rounded-md transition-colors">تنفيذ الخصم</button>
                </form>
            </Modal>
        </div>
    );
};

const ExpensesPage: React.FC<Omit<AppState, 'addDebtLogEntry' | 'manualTransactions' | 'setManualTransactions' | 'products' | 'setProducts' | 'invoices' | 'setInvoices' | 'debtLog' | 'setDebtLog' | 'cart' | 'setCart' | 'soundSettings' | 'setSoundSettings' | 'cartonsToOrder' | 'setCartonsToOrder' | 'autoDownloadBackupConfig' | 'setAutoDownloadBackupConfig'>> = ({ expenses, setExpenses, setToastMessage }) => {
    // ... no changes to logic, just styling layout ...
    const [isAddModalOpen, setAddModalOpen] = useState(false);
    const [isEditModalOpen, setEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
    const [isDeleteAllModalOpen, setIsDeleteAllModalOpen] = useState(false);
    const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
    const newExpenseFormRef = useRef<HTMLFormElement>(null);
    const editExpenseFormRef = useRef<HTMLFormElement>(null);
    const [displayLimit, setDisplayLimit] = useState(50);
    
    const displayedExpenses = useMemo(() => expenses.slice(0, displayLimit), [expenses, displayLimit]);

    const handleAddExpense = (e: React.FormEvent) => {
        e.preventDefault();
        const formData = new FormData(newExpenseFormRef.current!);
        const newExpense: Expense = {
            id: Date.now().toString(),
            description: formData.get('description') as string,
            amount: Number(formData.get('amount')),
            date: new Date().toISOString().split('T')[0],
        };
        setExpenses(prev => [newExpense, ...prev]);
        setToastMessage(`تم تسجيل مصروف: ${newExpense.description}`);
        setAddModalOpen(false);
    };

    const openEditModal = (expense: Expense) => {
        setSelectedExpense(expense);
        setEditModalOpen(true);
    };

    const handleEditExpense = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedExpense) return;
        const formData = new FormData(editExpenseFormRef.current!);
        const updatedExpense: Expense = {
            ...selectedExpense,
            description: formData.get('description') as string,
            amount: Number(formData.get('amount')),
        };
        setExpenses(prev => prev.map(ex => ex.id === updatedExpense.id ? updatedExpense : ex));
        setToastMessage(`تم تعديل المصروف: ${updatedExpense.description}`);
        setEditModalOpen(false);
    };

    const openDeleteModal = (expense: Expense) => {
        setSelectedExpense(expense);
        setDeleteModalOpen(true);
    };

    const handleDeleteExpense = () => {
        if (!selectedExpense) return;
        setExpenses(prev => prev.filter(ex => ex.id !== selectedExpense.id));
        setToastMessage(`تم حذف المصروف: ${selectedExpense.description}`);
        setDeleteModalOpen(false);
    };
    
    const handleDeleteAllExpenses = () => {
        setExpenses([]);
        setToastMessage("تم حذف جميع المصروفات بنجاح.");
        setIsDeleteAllModalOpen(false);
    };

    const totalExpenses = useMemo(() => expenses.reduce((sum, exp) => sum + exp.amount, 0), [expenses]);
    
    return (
        <div>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <h1 className="text-3xl font-bold text-cyan-400">صفحة المصروفات</h1>
                <div className="flex gap-4 w-full md:w-auto">
                    <button onClick={() => setAddModalOpen(true)} className="flex-1 md:flex-none justify-center items-center bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-md transition-colors flex gap-2">
                        <PlusIcon />
                        تسجيل مصروف
                    </button>
                    <button onClick={() => setIsDeleteAllModalOpen(true)} className="flex-1 md:flex-none justify-center items-center bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition-colors flex gap-2">
                        <TrashIcon className="h-5 w-5" />
                        حذف الكل
                    </button>
                </div>
            </div>
            
            <div className="bg-slate-800 rounded-lg shadow-lg p-6 mb-6">
                <h2 className="text-lg text-slate-400">إجمالي المصروفات</h2>
                <p className="text-4xl font-bold text-red-400">{formatCurrency(totalExpenses)} جنيه</p>
            </div>

            <div className="bg-slate-800 rounded-lg shadow-lg overflow-x-auto">
                <table className="w-full text-right min-w-[600px]">
                    <thead className="bg-slate-700">
                        <tr>
                            <th className="p-4">الوصف</th>
                            <th className="p-4">المبلغ</th>
                            <th className="p-4">التاريخ</th>
                            <th className="p-4">إجراءات</th>
                        </tr>
                    </thead>
                    <tbody>
                        {displayedExpenses.map(expense => (
                            <tr key={expense.id} className="border-b border-slate-700 last:border-b-0 hover:bg-slate-700/50">
                                <td className="p-4">{expense.description}</td>
                                <td className="p-4 text-red-400">{formatCurrency(expense.amount)} جنيه</td>
                                <td className="p-4 text-slate-400">{expense.date}</td>
                                <td className="p-4">
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => openEditModal(expense)} title="تعديل المصروف" className="p-2 bg-blue-600/80 hover:bg-blue-700/80 text-white rounded-md transition-colors">
                                            <PencilIcon />
                                        </button>
                                        <button onClick={() => openDeleteModal(expense)} title="حذف المصروف" className="p-2 bg-red-600/80 hover:bg-red-700/80 text-white rounded-md transition-colors">
                                            <TrashIcon />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                 {expenses.length === 0 && (
                    <div className="text-center py-8 text-slate-400">
                       لا توجد مصروفات مسجلة بعد.
                    </div>
                )}
            </div>
            <LoadMoreButton onClick={() => setDisplayLimit(prev => prev + 50)} remaining={expenses.length - displayedExpenses.length} />

            <Modal isOpen={isAddModalOpen} onClose={() => setAddModalOpen(false)} title="تسجيل مصروف جديد">
                <form ref={newExpenseFormRef} onSubmit={handleAddExpense} className="space-y-4">
                    <input name="description" type="text" placeholder="وصف المصروف" required className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                    <input name="amount" type="number" step="0.01" placeholder="المبلغ" required className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                    <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-md transition-colors">تسجيل</button>
                </form>
            </Modal>

            <Modal isOpen={isEditModalOpen} onClose={() => setEditModalOpen(false)} title={`تعديل مصروف: ${selectedExpense?.description}`}>
                <form ref={editExpenseFormRef} onSubmit={handleEditExpense} className="space-y-4">
                    <input name="description" type="text" placeholder="وصف المصروف" defaultValue={selectedExpense?.description} required className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                    <input name="amount" type="number" step="0.01" placeholder="المبلغ" defaultValue={selectedExpense?.amount} required className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                    <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-md transition-colors">حفظ التعديلات</button>
                </form>
            </Modal>
            
            <Modal isOpen={isDeleteModalOpen} onClose={() => setDeleteModalOpen(false)} title={`حذف مصروف: ${selectedExpense?.description}`}>
                <div className="space-y-6">
                    <p className="text-slate-300">هل أنت متأكد أنك تريد حذف هذا المصروف؟ لا يمكن التراجع عن هذا الإجراء.</p>
                    <div className="flex justify-end gap-4">
                        <button onClick={() => setDeleteModalOpen(false)} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-md transition-colors">إلغاء</button>
                        <button onClick={handleDeleteExpense} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition-colors">نعم، حذف</button>
                    </div>
                </div>
            </Modal>

            {/* New Modal for Delete All Expenses */}
            <Modal isOpen={isDeleteAllModalOpen} onClose={() => setIsDeleteAllModalOpen(false)} title="تأكيد حذف جميع المصروفات">
                <div className="space-y-6">
                    <p className="text-slate-300">هل أنت متأكد أنك تريد حذف جميع المصروفات؟ لا يمكن التراجع عن هذا الإجراء.</p>
                    <div className="flex justify-end gap-4">
                        <button onClick={() => setIsDeleteAllModalOpen(false)} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-md transition-colors">إلغاء</button>
                        <button onClick={handleDeleteAllExpenses} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition-colors">نعم، حذف الكل</button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

// ... InvoicesPage, CustomerDebtDetailsPage, DebtsPage, DebtLogPage, SalesLogPage, TreasuryPage, InventoryCountPage, LowStockPage
// For brevity, I'll apply the `overflow-x-auto` to their tables wrapper and responsive flex to headers in the final complete output below.
// Applying similar responsive fixes to all other pages...

const InvoicesPage: React.FC<Pick<AppState, 'invoices' | 'setInvoices' | 'setToastMessage' | 'addDebtLogEntry' | 'setManualTransactions' | 'products'>> = ({ invoices, setInvoices, setToastMessage, addDebtLogEntry, setManualTransactions, products }) => {
    // ... logic ...
    const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
    const [invoiceToEdit, setInvoiceToEdit] = useState<Invoice | null>(null);
    const editAmountRef = useRef<HTMLInputElement>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [displayLimit, setDisplayLimit] = useState(50);
    
    useEffect(() => {
        setDisplayLimit(50);
    }, [searchTerm]);

    const filteredInvoices = useMemo(() => {
        if (!searchTerm.trim()) {
            return invoices;
        }
        const lowercasedTerm = searchTerm.toLowerCase().trim();

        const productBarcodeMap = new Map<string, string>();
        products.forEach(p => {
            if (p.barcode) {
                productBarcodeMap.set(p.id, p.barcode);
            }
        });

        return invoices.filter(invoice => 
            invoice.invoiceNumber.toLowerCase().includes(lowercasedTerm) ||
            invoice.customerName.toLowerCase().includes(lowercasedTerm) ||
            invoice.date.includes(lowercasedTerm) ||
            invoice.items.some(item => 
                item.productName.toLowerCase().includes(lowercasedTerm) ||
                (productBarcodeMap.get(item.productId) || '').toLowerCase().includes(lowercasedTerm)
            )
        );
    }, [invoices, searchTerm, products]);
    
    const displayedInvoices = useMemo(() => filteredInvoices.slice(0, displayLimit), [filteredInvoices, displayLimit]);
    
    const handleEditInvoiceAmount = (e: React.FormEvent) => {
        e.preventDefault();
        if (!invoiceToEdit || !editAmountRef.current) return;

        const newAmount = Number(editAmountRef.current.value);
        const oldTotalAmount = invoiceToEdit.totalAmount;
        const paidAmount = invoiceToEdit.paidAmount || 0;
        const oldStatus = invoiceToEdit.status;

        if (oldStatus === 'debt' && newAmount < paidAmount) {
            setToastMessage(`المبلغ الجديد لا يمكن أن يكون أقل من المبلغ المدفوع (${formatCurrency(paidAmount)})`);
            return;
        }
        if (newAmount < 0) {
            setToastMessage(`المبلغ لا يمكن أن يكون سالباً.`);
            return;
        }

        const totalCostOfGoods = invoiceToEdit.items.reduce((cost, item) => {
            const itemCost = item.costPrice === undefined ? item.price : item.costPrice;
            return cost + (itemCost * item.quantity);
        }, 0);
        const newProfit = newAmount - totalCostOfGoods;

        if (oldStatus === 'paid' && newAmount < oldTotalAmount) {
            const refundAmount = oldTotalAmount - newAmount;
            const newTransaction: ManualTransaction = {
                id: Date.now().toString(),
                date: new Date().toISOString().split('T')[0],
                type: 'withdrawal',
                description: `استرداد بسبب تعديل فاتورة ${invoiceToEdit.invoiceNumber}`,
                amount: refundAmount,
            };
            setManualTransactions(prev => [newTransaction, ...prev]);

            setInvoices(prev => prev.map(inv => 
                inv.id === invoiceToEdit.id 
                ? { ...inv, totalAmount: newAmount, paidAmount: newAmount, totalProfit: newProfit }
                : inv
            ));
            setToastMessage(`تم تعديل الفاتورة وتسجيل استرداد بقيمة ${formatCurrency(refundAmount)}`);
        } else {
            const newStatus = (newAmount > paidAmount) ? 'debt' : 'paid';

            if (oldStatus === 'debt' || (oldStatus === 'paid' && newStatus === 'debt')) {
                const details = (oldStatus === 'paid' && newStatus === 'debt') 
                    ? `تحويل فاتورة مدفوعة إلى دين بعد تعديل المبلغ من ${formatCurrency(oldTotalAmount)} إلى ${formatCurrency(newAmount)}`
                    : `تعديل مبلغ فاتورة دين من ${formatCurrency(oldTotalAmount)} إلى ${formatCurrency(newAmount)}`;
                
                addDebtLogEntry({
                    action: 'edit_amount',
                    details: details,
                    invoiceNumber: invoiceToEdit.invoiceNumber,
                    customerName: invoiceToEdit.customerName,
                    amount: newAmount,
                });
            }
            
            setInvoices(prev => prev.map(inv =>
                inv.id === invoiceToEdit.id 
                ? { ...inv, totalAmount: newAmount, status: newStatus, totalProfit: newProfit } 
                : inv
            ));
            setToastMessage("تم تعديل مبلغ الفاتورة بنجاح.");
        }
        
        setInvoiceToEdit(null);
        setSelectedInvoice(null);
    };

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6 text-cyan-400">الفواتير</h1>
            <div className="mb-6">
                <input
                    type="text"
                    placeholder="ابحث برقم الفاتورة، العميل، التاريخ، اسم المنتج، أو الباركود..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full p-3 bg-slate-800 border border-slate-700 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                />
            </div>
             <div className="bg-slate-800 rounded-lg shadow-lg overflow-x-auto">
                <table className="w-full text-right min-w-[800px]">
                    <thead className="bg-slate-700">
                        <tr>
                            <th className="p-4">رقم الفاتورة</th>
                            <th className="p-4">العميل</th>
                            <th className="p-4">التاريخ</th>
                            <th className="p-4">الحالة</th>
                            <th className="p-4">عدد الأصناف</th>
                            <th className="p-4">الإجمالي</th>
                            <th className="p-4">الربح</th>
                        </tr>
                    </thead>
                    <tbody>
                        {displayedInvoices.length > 0 ? displayedInvoices.map(invoice => (
                            <tr key={invoice.id} className="border-b border-slate-700 last:border-b-0 hover:bg-slate-700/50 cursor-pointer" onClick={() => setSelectedInvoice(invoice)}>
                                <td className="p-4 font-mono">{invoice.invoiceNumber}</td>
                                <td className="p-4">{invoice.customerName}</td>
                                <td className="p-4 text-slate-400">{invoice.date}</td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 text-xs rounded-full font-semibold ${
                                        invoice.status === 'paid' ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'
                                    }`}>
                                        {invoice.status === 'paid' ? 'مدفوعة' : 'دين'}
                                    </span>
                                </td>
                                <td className="p-4">{invoice.items.length}</td>
                                <td className="p-4 text-cyan-400 font-bold">{formatCurrency(invoice.totalAmount)} جنيه</td>
                                <td className="p-4 text-teal-400 font-bold">{invoice.totalProfit !== undefined ? `${formatCurrency(invoice.totalProfit)} جنيه` : '---'}</td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={7} className="text-center p-8 text-slate-400">{searchTerm ? 'لا توجد فواتير تطابق بحثك.' : 'لا توجد فواتير بعد.'}</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            <LoadMoreButton onClick={() => setDisplayLimit(prev => prev + 50)} remaining={filteredInvoices.length - displayedInvoices.length} />

            {/* Modals remain the same but using updated Modal component */}
            {selectedInvoice && (
                <Modal isOpen={!!selectedInvoice} onClose={() => setSelectedInvoice(null)} title={`تفاصيل الفاتورة ${selectedInvoice.invoiceNumber}`} size="lg">
                    {/* ... content ... */}
                     <div>
                        <div className="space-y-4">
                            <div>
                                <p><span className="font-semibold text-slate-400">العميل:</span> {selectedInvoice.customerName}</p>
                                {selectedInvoice.receivedBy && (
                                    <p><span className="font-semibold text-slate-400">المستلم:</span> {selectedInvoice.receivedBy}</p>
                                )}
                                <p><span className="font-semibold text-slate-400">التاريخ:</span> {selectedInvoice.date}</p>
                                 <p><span className="font-semibold text-slate-400">الحالة:</span> <span className={`font-bold ${selectedInvoice.status === 'paid' ? 'text-green-400' : 'text-red-400'}`}>{selectedInvoice.status === 'paid' ? 'مدفوعة' : 'دين'}</span></p>
                                {selectedInvoice.status === 'debt' && (
                                    <>
                                        <p><span className="font-semibold text-slate-400">المبلغ المدفوع:</span> <span className="text-green-400">{formatCurrency(selectedInvoice.paidAmount || 0)} جنيه</span></p>
                                        <p><span className="font-semibold text-slate-400">المبلغ المتبقي:</span> <span className="text-red-400">{formatCurrency(selectedInvoice.totalAmount - (selectedInvoice.paidAmount || 0))} جنيه</span></p>
                                    </>
                                )}
                            </div>
                            <div className="border-t border-slate-700 pt-2 overflow-x-auto">
                                 <table className="w-full text-right min-w-[500px]">
                                    <thead className="border-b border-slate-600">
                                        <tr>
                                            <th className="py-2">المنتج</th>
                                            <th className="py-2">الكمية</th>
                                            <th className="py-2">سعر الوحدة</th>
                                            <th className="py-2">الإجمالي</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {selectedInvoice.items.map(item => {
                                            return (
                                                <tr key={item.productId} className="border-b border-slate-700 last:border-b-0">
                                                    <td className="py-2">{item.productName}</td>
                                                    <td className="py-2">{item.quantity}</td>
                                                    <td className="py-2">{formatCurrency(item.price)} جنيه</td>
                                                    <td className="py-2 font-semibold">{formatCurrency(item.quantity * item.price)} جنيه</td>
                                                </tr>
                                            )
                                        })}
                                    </tbody>
                                 </table>
                            </div>
                            <div className="pt-4 border-t border-slate-700 mt-4 space-y-2 text-lg text-right">
                                <div className="flex justify-between">
                                    <span className="font-semibold">الإجمالي:</span>
                                    <span className="font-bold text-cyan-400">{formatCurrency(selectedInvoice.totalAmount)} جنيه</span>
                                </div>
                                 {selectedInvoice.totalProfit !== undefined && (
                                    <div className="flex justify-between">
                                        <span className="font-semibold">الربح من الفاتورة:</span>
                                        <span className="font-bold text-teal-400">{formatCurrency(selectedInvoice.totalProfit)} جنيه</span>
                                    </div>
                                )}
                            </div>
                        </div>
                        <div className="pt-4 mt-4 border-t border-slate-700 flex justify-end">
                            <button 
                                onClick={() => setInvoiceToEdit(selectedInvoice)} 
                                className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-md transition-colors"
                            >
                                <PencilIcon />
                                تعديل الإجمالي
                            </button>
                        </div>
                    </div>
                </Modal>
            )}
             {invoiceToEdit && (
                <Modal
                    isOpen={!!invoiceToEdit}
                    onClose={() => setInvoiceToEdit(null)}
                    title={`تعديل مبلغ الفاتورة ${invoiceToEdit.invoiceNumber}`}
                >
                    <div className="space-y-4">
                        <div className="bg-slate-700/50 p-3 rounded-md space-y-1">
                            <p><span className="font-semibold text-slate-400">العميل:</span> {invoiceToEdit.customerName}</p>
                            <p><span className="font-semibold text-slate-400">المبلغ الإجمالي الحالي:</span> {formatCurrency(invoiceToEdit.totalAmount)} جنيه</p>
                            <p><span className="font-semibold text-slate-400">المبلغ المدفوع:</span> <span className="text-green-400">{formatCurrency(invoiceToEdit.paidAmount || 0)} جنيه</span></p>
                        </div>
                        <form onSubmit={handleEditInvoiceAmount} className="space-y-4 pt-4 border-t border-slate-700">
                            <label htmlFor="editAmount" className="block text-sm font-medium text-slate-300">أدخل المبلغ الإجمالي الجديد</label>
                            <input
                                ref={editAmountRef}
                                id="editAmount"
                                name="editAmount"
                                type="number"
                                placeholder="المبلغ الجديد"
                                defaultValue={invoiceToEdit.totalAmount}
                                required
                                autoFocus
                                className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                                min={0}
                                step="0.01"
                            />
                            <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-md transition-colors">حفظ التعديل</button>
                        </form>
                    </div>
                </Modal>
            )}
        </div>
    );
};

// ... Remaining pages logic kept consistent, ensuring table overflow wrapper ...

const Nav: React.FC<{ lowStockCount: number; onClose?: () => void; }> = ({ lowStockCount, onClose }) => {
    const location = useLocation();
    const navItems = [
        { path: '/', label: 'المبيعات', icon: <SaleIcon /> },
        { path: '/returns', label: 'المرتجعات', icon: <ReturnIcon /> },
        { path: '/inventory', label: 'المخازن', icon: <InventoryIcon /> },
        { path: '/expenses', label: 'المصروفات', icon: <ExpenseIcon /> },
        { path: '/invoices', label: 'الفواتير', icon: <InvoiceIcon /> },
        { path: '/debts', label: 'الديون', icon: <DebtsIcon /> },
        { path: '/debt-log', label: 'سجل الديون', icon: <HistoryIcon />},
        { path: '/sales-log', label: 'سجل المبيعات', icon: <SalesLogIcon />},
        { path: '/treasury', label: 'الخزنة', icon: <LockClosedIcon />},
        { path: '/inventory-count', label: 'جرد المخازن', icon: <ClipboardListIcon />},
        { path: '/low-stock', label: 'كشف النواقص', icon: <LowStockIcon />, badge: lowStockCount },
        { path: '/settings', label: 'إدارة البيانات', icon: <DataIcon /> },
        { path: '/sound-settings', label: 'إعدادات الصوت', icon: <SpeakerWaveIcon /> },
    ];

    return (
        <nav className="w-64 h-full bg-slate-800 p-4 flex flex-col flex-shrink-0 overflow-y-auto">
            <div className="flex justify-between items-center mb-8">
                 <h1 className="text-2xl font-bold text-cyan-400 text-center flex-grow">إدارة المبيعات</h1>
                 {onClose && (
                     <button onClick={onClose} className="lg:hidden text-slate-400 hover:text-white p-2">
                         <XIcon className="w-6 h-6" />
                     </button>
                 )}
            </div>
            <ul className="space-y-2">
                {navItems.map(item => {
                    const isActive = location.pathname === item.path;
                    return (
                        <li key={item.path}>
                            <Link 
                                to={item.path} 
                                onClick={onClose}
                                className={`flex items-center p-3 rounded-md transition-colors text-lg ${isActive ? 'bg-cyan-600 text-white' : 'text-slate-300 hover:bg-slate-700'}`}
                            >
                                {item.icon}
                                <span className="mr-3">{item.label}</span>
                                {item.badge !== undefined && item.badge > 0 && (
                                    <span className="mr-auto bg-red-500 text-white text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center">
                                        {item.badge}
                                    </span>
                                )}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
};

const CustomerDebtDetailsPage: React.FC<Pick<AppState, 'invoices'>> = ({ invoices }) => {
    // ... kept same logic ...
    const { customerName: encodedCustomerName } = useParams<{ customerName: string }>();
    const customerName = encodedCustomerName ? decodeURIComponent(encodedCustomerName) : '';
    const navigate = useNavigate();

    const customerDebtDetails = useMemo(() => {
        let totalDebt = 0;
        const productsInDebt: (InvoiceItem & { 
            invoiceNumber: string, 
            date: string, 
            receivedBy?: string,
            invoiceTotal: number, 
            invoicePaid: number,  
            invoiceRemaining: number 
        })[] = [];

        invoices.forEach(invoice => {
            if (invoice.customerName === customerName && invoice.status === 'debt') {
                const remainingOnInvoice = invoice.totalAmount - (invoice.paidAmount || 0);
                totalDebt += remainingOnInvoice;
                invoice.items.forEach(item => {
                    productsInDebt.push({ 
                        ...item, 
                        invoiceNumber: invoice.invoiceNumber,
                        date: invoice.date, 
                        receivedBy: invoice.receivedBy, 
                        invoiceTotal: invoice.totalAmount, 
                        invoicePaid: invoice.paidAmount || 0, 
                        invoiceRemaining: remainingOnInvoice 
                    });
                });
            }
        });

        return { totalDebt, productsInDebt: productsInDebt.sort((a,b) => a.productName.localeCompare(b.productName, 'ar')) };
    }, [invoices, customerName]);

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6 text-cyan-400">تفاصيل ديون العميل: <span className="text-white">{customerName}</span></h1>
            
            <div className="bg-slate-800 rounded-lg shadow-lg p-6 mb-6 flex flex-col md:flex-row justify-between items-center gap-4">
                <h2 className="text-lg text-slate-400">إجمالي الدين المتبقي لهذا العميل</h2>
                <p className="text-4xl font-bold text-red-400">{formatCurrency(customerDebtDetails.totalDebt)} جنيه</p>
            </div>

            <div className="bg-slate-800 rounded-lg shadow-lg overflow-x-auto">
                <table className="w-full text-right min-w-[900px]">
                    <thead className="bg-slate-700">
                        <tr>
                            <th className="p-4">المنتج</th>
                            <th className="p-4">رقم الفاتورة</th>
                            <th className="p-4">التاريخ</th> 
                            <th className="p-4">المستلم</th> 
                            <th className="p-4">حالة الفاتورة</th> 
                            <th className="p-4">الكمية</th>
                            <th className="p-4">سعر الوحدة</th>
                            <th className="p-4">إجمالي</th>
                        </tr>
                    </thead>
                    <tbody>
                        {customerDebtDetails.productsInDebt.length > 0 ? (
                            customerDebtDetails.productsInDebt.map((item, index) => {
                                const isRemaining = item.invoiceRemaining > 0;
                                return (
                                <tr key={`${item.invoiceNumber}-${item.productId}-${index}`} className="border-b border-slate-700 last:border-b-0 hover:bg-slate-700/50">
                                    <td className="p-4 font-semibold">{item.productName}</td>
                                    <td className="p-4 text-slate-400 font-mono">{item.invoiceNumber}</td>
                                    <td className="p-4 text-slate-400">{item.date}</td> 
                                    <td className="p-4 text-slate-400">{item.receivedBy || '---'}</td> 
                                    <td className="p-4 text-sm text-slate-300">
                                        إجمالي: {formatCurrency(item.invoiceTotal)} | مدفوع: {formatCurrency(item.invoicePaid)} |{' '}
                                        <span className={isRemaining ? 'text-red-400 font-semibold' : 'text-green-400'}>
                                            متبقي: {formatCurrency(item.invoiceRemaining)}
                                        </span>
                                    </td> 
                                    <td className="p-4 text-center">{item.quantity}</td>
                                    <td className="p-4">{formatCurrency(item.price)} جنيه</td>
                                    <td className="p-4 font-bold text-cyan-400">{formatCurrency(item.quantity * item.price)} جنيه</td>
                                </tr>
                            )})
                        ) : (
                            <tr>
                                <td colSpan={8} className="text-center p-8 text-slate-400"> 
                                    لا توجد منتجات متبقية كدين لهذا العميل.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <div className="flex justify-end mt-6">
                <button 
                    onClick={() => navigate('/debts')} 
                    className="flex items-center bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-md transition-colors"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    عودة لصفحة الديون
                </button>
            </div>
        </div>
    );
};
// ... other components (DebtsPage, DebtLogPage, SalesLogPage, TreasuryPage, InventoryCountPage, LowStockPage, Toast, App) will follow same pattern: wrapping tables in overflow-x-auto div and ensuring flex layouts wrap on mobile.

const DebtsPage: React.FC<Pick<AppState, 'invoices' | 'setInvoices' | 'setToastMessage' | 'products' | 'setProducts' | 'addDebtLogEntry' | 'setManualTransactions'>> = ({ invoices, setInvoices, setToastMessage, products, setProducts, addDebtLogEntry, setManualTransactions }) => {
    // ... logic ...
    type Debtor = { customerName: string; totalDebt: number; invoices: Invoice[] };
    const [selectedCustomer, setSelectedCustomer] = useState<Debtor | null>(null);
    const [invoiceToDelete, setInvoiceToDelete] = useState<Invoice | null>(null);
    const [isEditingName, setIsEditingName] = useState(false);
    const [editedName, setEditedName] = useState("");
    const [paymentInvoice, setPaymentInvoice] = useState<Invoice | null>(null);
    const paymentAmountRef = useRef<HTMLInputElement>(null);
    const [paymentReceivedBy, setPaymentReceivedBy] = useState(''); // New state for receivedBy
    const [invoiceToEdit, setInvoiceToEdit] = useState<Invoice | null>(null);
    const editAmountRef = useRef<HTMLInputElement>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [isGlobalPaymentModalOpen, setGlobalPaymentModalOpen] = useState(false);
    const globalPaymentAmountRef = useRef<HTMLInputElement>(null);
    const [globalPaymentReceivedBy, setGlobalPaymentReceivedBy] = useState(''); // New state for receivedBy in global payment
    const navigate = useNavigate();
    const [displayLimit, setDisplayLimit] = useState(50);

    useEffect(() => {
        setDisplayLimit(50);
    }, [searchTerm]);

    const debtData = useMemo(() => {
        const debtors: { [normalizedName: string]: { customerName: string; totalDebt: number; invoices: Invoice[] } } = {};
        
        invoices
            .filter(inv => inv.status === 'debt')
            .forEach(inv => {
                const normalizedName = inv.customerName.trim().toLowerCase();
                
                if (!debtors[normalizedName]) {
                    debtors[normalizedName] = { 
                        customerName: inv.customerName.trim(), // Store the first-encountered casing for display
                        totalDebt: 0, 
                        invoices: [] 
                    };
                }
                debtors[normalizedName].totalDebt += (inv.totalAmount - (inv.paidAmount || 0));
                debtors[normalizedName].invoices.push(inv);
            });
            
        return Object.values(debtors)
            .sort((a, b) => b.totalDebt - a.totalDebt);
    }, [invoices]);
    
    const filteredDebtData = useMemo(() => {
        if (!searchTerm.trim()) {
            return debtData;
        }
        const lowercasedTerm = searchTerm.toLowerCase().trim();
        return debtData.filter(debtor =>
            debtor.customerName.toLowerCase().includes(lowercasedTerm)
        );
    }, [debtData, searchTerm]);

    const displayedDebtData = useMemo(() => filteredDebtData.slice(0, displayLimit), [filteredDebtData, displayLimit]);

    const totalOverallDebt = useMemo(() => filteredDebtData.reduce((sum, debtor) => sum + debtor.totalDebt, 0), [filteredDebtData]);
    
    // ... handlers ...
    const handleApplyPayment = (e: React.FormEvent) => {
        e.preventDefault();
        if (!paymentInvoice || !paymentAmountRef.current) return;
        
        const amount = Number(paymentAmountRef.current.value);
        const remaining = paymentInvoice.totalAmount - (paymentInvoice.paidAmount || 0);

        if (amount <= 0 || amount > remaining) {
            setToastMessage(`المبلغ المدفوع يجب أن يكون أكبر من صفر وأقل من أو يساوي المبلغ المتبقي (${formatCurrency(remaining)})`);
            return;
        }

        const newTransaction: ManualTransaction = {
            id: Date.now().toString() + '-debt-payment',
            date: new Date().toISOString().split('T')[0],
            type: 'deposit',
            description: `تحصيل دين من العميل ${paymentInvoice.customerName} (فاتورة ${paymentInvoice.invoiceNumber})${paymentReceivedBy ? ` بواسطة ${paymentReceivedBy}` : ''}`,
            amount: amount,
        };
        setManualTransactions(prev => [newTransaction, ...prev]);

        const newPaidAmount = (paymentInvoice.paidAmount || 0) + amount;
        const isFullyPaid = newPaidAmount >= paymentInvoice.totalAmount;

        addDebtLogEntry({
            action: isFullyPaid ? 'pay' : 'apply_payment',
            details: isFullyPaid ? `سداد كامل فاتورة العميل ${paymentInvoice.customerName}` : `تسجيل دفعة لفاتورة العميل ${paymentInvoice.customerName}`,
            invoiceNumber: paymentInvoice.invoiceNumber,
            customerName: paymentInvoice.customerName,
            amount: amount,
            receivedBy: paymentReceivedBy || undefined, // Include receivedBy here
        });

        setInvoices(prevInvoices => 
            prevInvoices.map(inv => {
                if (inv.id === paymentInvoice.id) {
                    return { 
                        ...inv, 
                        paidAmount: newPaidAmount,
                        status: isFullyPaid ? 'paid' : 'debt' 
                    };
                }
                return inv;
            })
        );
        
        setToastMessage(`تم تسجيل دفعة ${formatCurrency(amount)} من العميل ${paymentInvoice.customerName} للفاتورة ${paymentInvoice.invoiceNumber} بنجاح.`);
        setPaymentInvoice(null);
        setPaymentReceivedBy(''); // Clear receivedBy field
        setSelectedCustomer(null); // Re-open selected customer modal will trigger re-calculation
    };

    const handleApplyGlobalPayment = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedCustomer || !globalPaymentAmountRef.current) return;
        
        const paymentAmount = Number(globalPaymentAmountRef.current.value);
        let amountToApply = paymentAmount; // Use a mutable copy
        const totalDebt = selectedCustomer.totalDebt;
    
        if (paymentAmount <= 0 || paymentAmount > totalDebt) {
            setToastMessage(`المبلغ المدفوع يجب أن يكون أكبر من صفر وأقل من أو يساوي إجمالي الدين (${formatCurrency(totalDebt)})`);
            return;
        }

        const newTransaction: ManualTransaction = {
            id: Date.now().toString() + '-global-payment',
            date: new Date().toISOString().split('T')[0],
            type: 'deposit',
            description: `تحصيل دفعة إجمالية من العميل ${selectedCustomer.customerName}${globalPaymentReceivedBy ? ` بواسطة ${globalPaymentReceivedBy}` : ''}`,
            amount: paymentAmount,
        };
        setManualTransactions(prev => [newTransaction, ...prev]);
    
        // Get all debt invoices for the customer, sorted oldest first
        const customerInvoicesToUpdate = invoices
            .filter(inv => inv.customerName === selectedCustomer.customerName && inv.status === 'debt')
            .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        
        const updatedInvoicesMap = new Map<string, Invoice>();
        
        for (const invoice of customerInvoicesToUpdate) {
            if (amountToApply <= 0) break;
            
            const remainingOnInvoice = invoice.totalAmount - (invoice.paidAmount || 0);
            const paymentForThisInvoice = Math.min(amountToApply, remainingOnInvoice);
            
            const newPaidAmount = (invoice.paidAmount || 0) + paymentForThisInvoice;
            const isFullyPaid = newPaidAmount >= invoice.totalAmount;
            
            const updatedInvoice: Invoice = {
                ...invoice,
                paidAmount: newPaidAmount,
                status: isFullyPaid ? 'paid' : 'debt'
            };
            updatedInvoicesMap.set(invoice.id, updatedInvoice);
    
            addDebtLogEntry({
                action: isFullyPaid ? 'pay' : 'apply_payment',
                details: `تسجيل دفعة جزئية من دفعة إجمالية (${formatCurrency(paymentAmount)}) للفاتورة ${invoice.invoiceNumber} للعميل ${invoice.customerName}`,
                invoiceNumber: invoice.invoiceNumber,
                customerName: invoice.customerName,
                amount: paymentForThisInvoice,
                receivedBy: globalPaymentReceivedBy || undefined, // Include receivedBy here
            });
    
            amountToApply -= paymentForThisInvoice;
        }
        
        // Apply the updates to the main invoices state
        setInvoices(prevInvoices => prevInvoices.map(inv => updatedInvoicesMap.get(inv.id) || inv));

        setToastMessage(`تم تسجيل دفعة إجمالية بقيمة ${formatCurrency(paymentAmount)} من العميل ${selectedCustomer.customerName} بنجاح.`);
        setGlobalPaymentModalOpen(false);
        setGlobalPaymentReceivedBy(''); // Clear receivedBy field
        setSelectedCustomer(null); // Force refresh of details in modal
    };

    const handleDeleteInvoiceConfirm = () => {
        if (!invoiceToDelete) return;

        addDebtLogEntry({
            action: 'delete',
            details: `حذف فاتورة دين للعميل ${invoiceToDelete.customerName}`,
            invoiceNumber: invoiceToDelete.invoiceNumber,
            customerName: invoiceToDelete.customerName,
            amount: invoiceToDelete.totalAmount,
        });

        setProducts(prevProducts => {
            const newProducts = [...prevProducts];
            invoiceToDelete.items.forEach(item => {
                const productIndex = newProducts.findIndex(p => p.id === item.productId);
                if (productIndex > -1) {
                    newProducts[productIndex].quantity += item.quantity;
                }
            });
            return newProducts;
        });

        setInvoices(prevInvoices => prevInvoices.filter(inv => inv.id !== invoiceToDelete.id));

        setToastMessage(`تم حذف الفاتورة رقم ${invoiceToDelete.invoiceNumber} بنجاح.`);
        setInvoiceToDelete(null);
        setSelectedCustomer(null);
    };

    const handleEditCustomerName = () => {
        if (!selectedCustomer || !editedName.trim() || editedName.trim() === selectedCustomer.customerName) {
            setIsEditingName(false);
            return;
        }
    
        const oldName = selectedCustomer.customerName;
        const newName = editedName.trim();
    
        addDebtLogEntry({
            action: 'edit_customer',
            details: `تم تغيير اسم العميل من "${oldName}" إلى "${newName}"`,
            customerName: newName,
        });
    
        const invoiceIdsToUpdate = new Set(selectedCustomer.invoices.map(inv => inv.id));
    
        setInvoices(prev => prev.map(inv => 
            invoiceIdsToUpdate.has(inv.id) ? { ...inv, customerName: newName } : inv
        ));
    
        setToastMessage(`تم تغيير اسم العميل بنجاح.`);
        setIsEditingName(false);
        setSelectedCustomer(null);
    };

    const handleEditInvoiceAmount = (e: React.FormEvent) => {
        e.preventDefault();
        if (!invoiceToEdit || !editAmountRef.current) return;

        const newAmount = Number(editAmountRef.current.value);
        const paidAmount = invoiceToEdit.paidAmount || 0;
        const oldAmount = invoiceToEdit.totalAmount;

        if (newAmount < paidAmount) {
            setToastMessage(`المبلغ الجديد لا يمكن أن يكون أقل من المبلغ المدفوع (${formatCurrency(paidAmount)})`);
            return;
        }

        addDebtLogEntry({
            action: 'edit_amount',
            details: `تعديل مبلغ الفاتورة من ${formatCurrency(oldAmount)} إلى ${formatCurrency(newAmount)}`,
            invoiceNumber: invoiceToEdit.invoiceNumber,
            customerName: invoiceToEdit.customerName,
            amount: newAmount,
        });

        setInvoices(prevInvoices =>
            prevInvoices.map(inv =>
                inv.id === invoiceToEdit.id ? { ...inv, totalAmount: newAmount } : inv
            )
        );

        setToastMessage("تم تعديل مبلغ الفاتورة بنجاح.");
        setInvoiceToEdit(null);
        setSelectedCustomer(null); // Force refresh of details
    };

    return (
        <div>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <h1 className="text-3xl font-bold text-cyan-400">صفحة الديون</h1>
                 <Link to="/debt-log" className="flex items-center bg-slate-700 hover:bg-slate-600 text-white font-bold py-2 px-4 rounded-md transition-colors w-full md:w-auto justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    عرض سجل الديون
                </Link>
            </div>
            
            <div className="mb-6">
                <input
                    type="text"
                    placeholder="ابحث باسم العميل..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full p-3 bg-slate-800 border border-slate-700 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-slate-800 rounded-lg shadow-lg p-6">
                    <h2 className="text-lg text-slate-400">إجمالي الديون {searchTerm.trim() ? '(للعملاء المحددين)' : 'المستحقة'}</h2>
                    <p className="text-3xl font-bold text-red-400">{formatCurrency(totalOverallDebt)} جنيه</p>
                </div>
                 <div className="bg-slate-800 rounded-lg shadow-lg p-6">
                    <h2 className="text-lg text-slate-400">عدد العملاء المدينين {searchTerm.trim() ? '(المطابقين للبحث)' : ''}</h2>
                    <p className="text-3xl font-bold text-amber-400">{filteredDebtData.length}</p>
                </div>
            </div>

            <div className="bg-slate-800 rounded-lg shadow-lg overflow-x-auto">
                 <table className="w-full text-right min-w-[600px]">
                    <thead className="bg-slate-700">
                        <tr>
                            <th className="p-4">اسم العميل</th>
                            <th className="p-4">إجمالي الدين</th>
                            <th className="p-4">عدد الفواتير</th>
                            <th className="p-4">إجراء</th>
                        </tr>
                    </thead>
                    <tbody>
                        {displayedDebtData.length > 0 ? displayedDebtData.map(debtor => (
                            <tr key={debtor.customerName} className="border-b border-slate-700 last:border-b-0 hover:bg-slate-700/50">
                                <td className="p-4 font-semibold">{debtor.customerName}</td>
                                <td className="p-4 text-red-400 font-bold">{formatCurrency(debtor.totalDebt)} جنيه</td>
                                <td className="p-4">{debtor.invoices.length}</td>
                                <td className="p-4">
                                    <button onClick={() => setSelectedCustomer(debtor)} className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-1 px-3 rounded-md text-sm">
                                        عرض التفاصيل
                                    </button>
                                </td>
                            </tr>
                        )) : (
                             <tr>
                                <td colSpan={4} className="text-center p-8 text-slate-400">
                                     {searchTerm ? 'لا يوجد عملاء يطابقون بحثك.' : 'لا توجد ديون مسجلة حالياً.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            <LoadMoreButton onClick={() => setDisplayLimit(prev => prev + 50)} remaining={filteredDebtData.length - displayedDebtData.length} />

            {/* Modals for debts page... */}
             {selectedCustomer && (
                <Modal 
                    isOpen={!!selectedCustomer} 
                    onClose={() => { setSelectedCustomer(null); setIsEditingName(false); }} 
                    title={isEditingName ? 'تعديل اسم العميل' : `ديون العميل: ${selectedCustomer.customerName}`}
                    size="lg"
                >
                    <div className="space-y-4">
                        {isEditingName ? (
                             <div className="flex gap-2 p-3 bg-slate-900/50 rounded-md">
                                <input 
                                    type="text"
                                    value={editedName}
                                    onChange={(e) => setEditedName(e.target.value)}
                                    className="flex-grow p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                                    autoFocus
                                    onKeyDown={(e) => e.key === 'Enter' && handleEditCustomerName()}
                                />
                                <button onClick={handleEditCustomerName} className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-3 rounded-md transition-colors">حفظ</button>
                                <button onClick={() => setIsEditingName(false)} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-3 rounded-md transition-colors">إلغاء</button>
                            </div>
                        ) : (
                            <div className="bg-slate-900/50 p-3 rounded-md flex flex-col sm:flex-row justify-between items-center gap-3">
                                <div className="flex items-center gap-3 flex-wrap justify-center sm:justify-start">
                                    <span className="font-semibold">إجمالي الدين:</span>
                                    <span className="text-lg font-bold text-red-400">{formatCurrency(selectedCustomer.totalDebt)} جنيه</span>
                                </div>
                                <div className="flex items-center gap-2 flex-wrap justify-center sm:justify-end">
                                    <button
                                        onClick={() => setGlobalPaymentModalOpen(true)}
                                        title="تسجيل دفعة إجمالية"
                                        className="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-3 rounded-md transition-colors text-sm whitespace-nowrap"
                                    >
                                        دفعة إجمالية
                                    </button>
                                     <button
                                        onClick={() => navigate(`/customer-debt-details/${encodeURIComponent(selectedCustomer.customerName)}`)}
                                        title="عرض تفاصيل المنتجات"
                                        className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-3 rounded-md transition-colors text-sm whitespace-nowrap"
                                    >
                                        <DocumentTextIcon className="inline-block h-5 w-5 mr-1 align-bottom"/>
                                        تفاصيل المنتجات
                                    </button>
                                    <button 
                                        onClick={() => { setIsEditingName(true); setEditedName(selectedCustomer.customerName); }} 
                                        title="تعديل اسم العميل" 
                                        className="p-2 bg-blue-600/80 hover:bg-blue-700/80 text-white rounded-md transition-colors"
                                    >
                                        <PencilIcon />
                                    </button>
                                </div>
                            </div>
                        )}
                        
                        <h3 className="font-bold pt-2">الفواتير غير المدفوعة:</h3>
                        <div className="max-h-80 overflow-y-auto pr-2 space-y-2">
                        {selectedCustomer.invoices.map(invoice => (
                            <div key={invoice.id} className="bg-slate-700 p-3 rounded-md flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                                <div className="flex-grow">
                                    <p className="font-mono font-semibold">{invoice.invoiceNumber} <span className="text-xs text-slate-400">({invoice.date})</span></p>
                                    <div className="text-sm text-slate-300 flex flex-wrap gap-x-3 gap-y-1 mt-1">
                                        <span>الإجمالي: <span className="font-semibold text-white">{formatCurrency(invoice.totalAmount)}</span></span>
                                        <span className="text-green-400">المدفوع: <span className="font-semibold">{formatCurrency(invoice.paidAmount || 0)}</span></span>
                                        <span className="text-red-400">المتبقي: <span className="font-semibold">{formatCurrency(invoice.totalAmount - (invoice.paidAmount || 0))}</span></span>
                                    </div>
                                </div>
                                <div className="flex gap-2 self-end sm:self-center">
                                    <button onClick={() => setPaymentInvoice(invoice)} className="bg-green-600 hover:bg-green-700 text-white font-bold py-1 px-3 rounded-md text-sm transition-colors">
                                        تسجيل دفعة
                                    </button>
                                    <button onClick={() => setInvoiceToEdit(invoice)} title="تعديل المبلغ" className="p-2 bg-purple-600/80 hover:bg-purple-700/80 text-white rounded-md transition-colors">
                                        <PencilIcon />
                                    </button>
                                    <button onClick={() => setInvoiceToDelete(invoice)} title="حذف الفاتورة" className="p-2 bg-red-600/80 hover:bg-red-700/80 text-white rounded-md transition-colors">
                                        <TrashIcon />
                                    </button>
                                </div>
                            </div>
                        ))}
                        </div>
                    </div>
                </Modal>
            )}

            {isGlobalPaymentModalOpen && selectedCustomer && (
                <Modal
                    isOpen={isGlobalPaymentModalOpen}
                    onClose={() => {setGlobalPaymentModalOpen(false); setGlobalPaymentReceivedBy('');}}
                    title={`تسجيل دفعة إجمالية للعميل: ${selectedCustomer.customerName}`}
                >
                    <div className="space-y-4">
                        <div className="bg-slate-700/50 p-3 rounded-md space-y-1">
                            <p className="font-bold">
                                <span className="font-semibold text-slate-400">إجمالي الدين الحالي:</span>{' '}
                                <span className="text-red-400">{formatCurrency(selectedCustomer.totalDebt)} جنيه</span>
                            </p>
                        </div>
                        <form onSubmit={handleApplyGlobalPayment} className="space-y-4 pt-4 border-t border-slate-700">
                            <label htmlFor="globalPaymentAmount" className="block text-sm font-medium text-slate-300">أدخل مبلغ الدفعة الإجمالية</label>
                            <input
                                ref={globalPaymentAmountRef}
                                id="globalPaymentAmount"
                                name="globalPaymentAmount"
                                type="number"
                                placeholder="المبلغ"
                                required
                                autoFocus
                                className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                                max={selectedCustomer.totalDebt}
                                min="0.01"
                                step="0.01"
                            />
                            <input
                                type="text"
                                placeholder="اسم المستلم (اختياري)"
                                value={globalPaymentReceivedBy}
                                onChange={(e) => setGlobalPaymentReceivedBy(e.target.value)}
                                className="w-full p-2 mb-3 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                            />
                            <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-md transition-colors">
                                تسجيل الدفعة
                            </button>
                        </form>
                    </div>
                </Modal>
            )}

            {paymentInvoice && (
                <Modal 
                    isOpen={!!paymentInvoice} 
                    onClose={() => { setPaymentInvoice(null); setPaymentReceivedBy(''); }} 
                    title={`تسجيل دفعة للفاتورة ${paymentInvoice.invoiceNumber}`}
                >
                    <div className="space-y-4">
                        <div className="bg-slate-700/50 p-3 rounded-md space-y-1">
                            <p><span className="font-semibold text-slate-400">العميل:</span> {paymentInvoice.customerName}</p>
                            <p><span className="font-semibold text-slate-400">إجمالي الفاتورة:</span> {formatCurrency(paymentInvoice.totalAmount)} جنيه</p>
                            <p><span className="font-semibold text-slate-400">المبلغ المدفوع:</span> <span className="text-green-400">{formatCurrency(paymentInvoice.paidAmount || 0)} جنيه</span></p>
                            <p className="font-bold"><span className="font-semibold text-slate-400">المبلغ المتبقي:</span> <span className="text-red-400">{formatCurrency(paymentInvoice.totalAmount - (paymentInvoice.paidAmount || 0))} جنيه</span></p>
                        </div>
                        <form onSubmit={handleApplyPayment} className="space-y-4 pt-4 border-t border-slate-700">
                            <label htmlFor="paymentAmount" className="block text-sm font-medium text-slate-300">أدخل مبلغ الدفعة</label>
                            <input 
                                ref={paymentAmountRef}
                                id="paymentAmount"
                                name="paymentAmount" 
                                type="number" 
                                placeholder="المبلغ" 
                                required 
                                autoFocus
                                className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" 
                                max={paymentInvoice.totalAmount - (paymentInvoice.paidAmount || 0)}
                                min="0.01"
                                step="0.01"
                            />
                            <input
                                type="text"
                                placeholder="اسم المستلم (اختياري)"
                                value={paymentReceivedBy}
                                onChange={(e) => setPaymentReceivedBy(e.target.value)}
                                className="w-full p-2 mb-3 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                            />
                            <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-md transition-colors">تسجيل الدفعة</button>
                        </form>
                    </div>
                </Modal>
            )}
            
            {invoiceToDelete && (
                <Modal isOpen={!!invoiceToDelete} onClose={() => setInvoiceToDelete(null)} title={`حذف الفاتورة ${invoiceToDelete.invoiceNumber}`}>
                    <div className="space-y-6">
                        <p className="text-slate-300">هل أنت متأكد أنك تريد حذف هذه الفاتورة؟ سيتم إرجاع المنتجات الموجودة فيها إلى المخزون. لا يمكن التراجع عن هذا الإجراء.</p>
                        <div className="flex justify-end gap-4">
                            <button onClick={() => setInvoiceToDelete(null)} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-md transition-colors">إلغاء</button>
                            <button onClick={handleDeleteInvoiceConfirm} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition-colors">نعم، حذف</button>
                        </div>
                    </div>
                </Modal>
            )}

            {invoiceToEdit && (
                <Modal
                    isOpen={!!invoiceToEdit}
                    onClose={() => setInvoiceToEdit(null)}
                    title={`تعديل مبلغ الفاتورة ${invoiceToEdit.invoiceNumber}`}
                >
                    <div className="space-y-4">
                        <div className="bg-slate-700/50 p-3 rounded-md space-y-1">
                            <p><span className="font-semibold text-slate-400">العميل:</span> {invoiceToEdit.customerName}</p>
                            <p><span className="font-semibold text-slate-400">المبلغ الإجمالي الحالي:</span> {formatCurrency(invoiceToEdit.totalAmount)} جنيه</p>
                            <p><span className="font-semibold text-slate-400">المبلغ المدفوع:</span> <span className="text-green-400">{formatCurrency(invoiceToEdit.paidAmount || 0)} جنيه</span></p>
                        </div>
                        <form onSubmit={handleEditInvoiceAmount} className="space-y-4 pt-4 border-t border-slate-700">
                            <label htmlFor="editAmount" className="block text-sm font-medium text-slate-300">أدخل المبلغ الإجمالي الجديد</label>
                            <input
                                ref={editAmountRef}
                                id="editAmount"
                                name="editAmount"
                                type="number"
                                placeholder="المبلغ الجديد"
                                defaultValue={invoiceToEdit.totalAmount}
                                required
                                autoFocus
                                className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                                min={invoiceToEdit.paidAmount || 0}
                                step="0.01"
                            />
                            <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-md transition-colors">حفظ التعديل</button>
                        </form>
                    </div>
                </Modal>
            )}

        </div>
    );
};
const DebtLogPage: React.FC<{ debtLog: DebtLogEntry[] }> = ({ debtLog }) => {
   // ... existing debt log logic ...
    const [searchTerm, setSearchTerm] = useState('');
    const [displayLimit, setDisplayLimit] = useState(50);

    useEffect(() => {
        setDisplayLimit(50);
    }, [searchTerm]);

    const getActionStyle = (action: DebtLogEntry['action']) => {
        switch (action) {
            case 'create': return 'bg-blue-500/20 text-blue-300';
            case 'pay': return 'bg-green-500/20 text-green-300';
            case 'apply_payment': return 'bg-teal-500/20 text-teal-300';
            case 'delete': return 'bg-red-500/20 text-red-300';
            case 'edit_customer': return 'bg-yellow-500/20 text-yellow-300';
            case 'edit_amount': return 'bg-purple-500/20 text-purple-300';
            case 'return': return 'bg-orange-500/20 text-orange-300';
            default: return 'bg-slate-600/20 text-slate-300';
        }
    };

    const getActionText = (action: DebtLogEntry['action']) => {
        switch (action) {
            case 'create': return 'إنشاء دين';
            case 'pay': return 'سداد كامل';
            case 'apply_payment': return 'تسجيل دفعة';
            case 'delete': return 'حذف دين';
            case 'edit_customer': return 'تعديل عميل';
            case 'edit_amount': return 'تعديل مبلغ';
            case 'return': return 'مرتجع دين';
            default: return action;
        }
    };
    
    const getAmountColor = (action: DebtLogEntry['action']) => {
        switch(action) {
            case 'pay':
            case 'apply_payment':
                return 'text-green-400';
            case 'create':
            case 'delete':
                return 'text-red-400';
            case 'edit_amount':
            case 'return':
                return 'text-amber-400';
            default:
                return '';
        }
    }

    const filteredDebtLog = useMemo(() => {
        if (!searchTerm.trim()) {
            return debtLog;
        }
        const lowercasedTerm = searchTerm.toLowerCase().trim();
        const customerMatches: DebtLogEntry[] = [];
        const otherMatches: DebtLogEntry[] = [];
    
        debtLog.forEach(entry => {
            const date = new Date(entry.timestamp).toLocaleDateString('ar-EG');
            const time = new Date(entry.timestamp).toLocaleTimeString('ar-EG');
            
            const actionText = getActionText(entry.action);

            const match = (
                entry.customerName.toLowerCase().includes(lowercasedTerm) ||
                (entry.invoiceNumber || '').toLowerCase().includes(lowercasedTerm) ||
                entry.details.toLowerCase().includes(lowercasedTerm) ||
                actionText.toLowerCase().includes(lowercasedTerm) ||
                date.includes(lowercasedTerm) ||
                time.includes(lowercasedTerm) ||
                (entry.receivedBy && entry.receivedBy.toLowerCase().includes(lowercasedTerm)) // Include receivedBy in search
            );

            if (match) {
                if (entry.customerName.toLowerCase().includes(lowercasedTerm)) {
                    customerMatches.push(entry);
                } else {
                    otherMatches.push(entry);
                }
            }
        });

        // Prioritize customer name matches
        customerMatches.sort((a, b) => {
            // Sort by customer name for consistent results
            return a.customerName.localeCompare(b.customerName, 'ar');
        });

        // Combine and sort by timestamp
        return [...customerMatches, ...otherMatches].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    }, [debtLog, searchTerm]);
    
    const displayedDebtLog = useMemo(() => filteredDebtLog.slice(0, displayLimit), [filteredDebtLog, displayLimit]);

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6 text-cyan-400">سجل الديون</h1>
            <div className="mb-6">
                <input
                    type="text"
                    placeholder="ابحث بالعميل، الفاتورة، التفاصيل، الإجراء، المستلم أو التاريخ..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full p-3 bg-slate-800 border border-slate-700 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                />
            </div>
            <div className="bg-slate-800 rounded-lg shadow-lg overflow-x-auto">
                <table className="w-full text-right min-w-[900px]">
                    <thead className="bg-slate-700">
                        <tr>
                            <th className="p-4">التاريخ والوقت</th>
                            <th className="p-4">الإجراء</th>
                            <th className="p-4">العميل</th>
                            <th className="p-4">رقم الفاتورة</th>
                            <th className="p-4">المبلغ</th>
                            <th className="p-4">التفاصيل</th>
                            <th className="p-4">المستلم</th> 
                        </tr>
                    </thead>
                    <tbody>
                        {displayedDebtLog.length > 0 ? displayedDebtLog.map(entry => (
                            <tr key={entry.id} className="border-b border-slate-700 last:border-b-0 hover:bg-slate-700/50">
                                <td className="p-4 text-slate-400 font-mono text-sm">{new Date(entry.timestamp).toLocaleString('ar-EG')}</td>
                                <td className="p-4">
                                    <span className={`px-3 py-1 text-xs rounded-full font-semibold ${getActionStyle(entry.action)}`}>
                                        {getActionText(entry.action)}
                                    </span>
                                </td>
                                <td className="p-4 font-semibold">{entry.customerName}</td>
                                <td className="p-4 font-mono">{entry.invoiceNumber || 'N/A'}</td>
                                <td className={`p-4 font-bold ${getAmountColor(entry.action)}`}>{entry.amount ? `${formatCurrency(entry.amount)} جنيه` : ''}</td>
                                <td className="p-4 text-slate-300">{entry.details}</td>
                                <td className="p-4 text-slate-400">{entry.receivedBy || '---'}</td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={7} className="text-center p-8 text-slate-400"> 
                                    {searchTerm ? 'لا توجد سجلات تطابق بحثك.' : 'لا توجد سجلات في سجل الديون بعد.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            <LoadMoreButton onClick={() => setDisplayLimit(prev => prev + 50)} remaining={filteredDebtLog.length - displayedDebtLog.length} />
        </div>
    );
};

// ... Apply overflow to remaining pages as well ... 
// Treasury Page
const TreasuryPage: React.FC<Pick<AppState, 'invoices' | 'manualTransactions' | 'setManualTransactions' | 'setToastMessage'>> = ({ invoices, manualTransactions, setManualTransactions, setToastMessage }) => {
    // ... logic ...
    const [isDepositModalOpen, setDepositModalOpen] = useState(false);
    const [isWithdrawalModalOpen, setWithdrawalModalOpen] = useState(false);
    const [isResetModalOpen, setResetModalOpen] = useState(false);
    const [isEditModalOpen, setEditModalOpen] = useState(false);
    const [isDeleteModalOpen, setDeleteModalOpen] = useState(false);
    const [selectedTransaction, setSelectedTransaction] = useState<ManualTransaction | null>(null);
    const depositFormRef = useRef<HTMLFormElement>(null);
    const withdrawalFormRef = useRef<HTMLFormElement>(null);
    const editFormRef = useRef<HTMLFormElement>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [displayLimit, setDisplayLimit] = useState(50);

    useEffect(() => {
        setDisplayLimit(50);
    }, [searchTerm]);

    const totalCashSales = useMemo(() => 
        invoices
            .filter(inv => inv.status === 'paid')
            .reduce((sum, inv) => sum + inv.totalAmount, 0), 
    [invoices]);

    const totalDeposits = useMemo(() =>
        manualTransactions
            .filter(t => t.type === 'deposit')
            .reduce((sum, t) => sum + t.amount, 0),
    [manualTransactions]);

    const totalWithdrawals = useMemo(() =>
        manualTransactions
            .filter(t => t.type === 'withdrawal')
            .reduce((sum, t) => sum + t.amount, 0),
    [manualTransactions]);

    const currentBalance = totalCashSales + totalDeposits - totalWithdrawals;

    const unifiedLog = useMemo(() => {
        const salesByDay: { [date: string]: number } = {};
        invoices.filter(inv => inv.status === 'paid').forEach(inv => {
            salesByDay[inv.date] = (salesByDay[inv.date] || 0) + inv.totalAmount;
        });

        const salesLog = Object.entries(salesByDay).map(([date, total]) => ({
            id: `sale-${date}`,
            date,
            type: 'sale' as const,
            description: `إجمالي مبيعات يوم ${date}`,
            amount: total
        }));

        const manualLog = manualTransactions.map(t => ({
            ...t,
        }));

        return [...salesLog, ...manualLog].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [invoices, manualTransactions]);

    const filteredLog = useMemo(() => {
        if (!searchTerm.trim()) {
            return unifiedLog;
        }
        const lowercasedTerm = searchTerm.toLowerCase().trim();
        return unifiedLog.filter(entry => 
            entry.description.toLowerCase().includes(lowercasedTerm) ||
            entry.date.includes(lowercasedTerm)
        );
    }, [unifiedLog, searchTerm]);
    
    const displayedLog = useMemo(() => filteredLog.slice(0, displayLimit), [filteredLog, displayLimit]);

    const handleAddDeposit = (e: React.FormEvent) => {
        e.preventDefault();
        const formData = new FormData(depositFormRef.current!);
        const newTransaction: ManualTransaction = {
            id: Date.now().toString(),
            date: new Date().toISOString().split('T')[0],
            type: 'deposit',
            description: formData.get('description') as string,
            amount: Number(formData.get('amount')),
        };
        setManualTransactions(prev => [newTransaction, ...prev]);
        setToastMessage(`تم تسجيل إيداع بمبلغ ${formatCurrency(newTransaction.amount)}`);
        setDepositModalOpen(false);
    };

    const handleAddWithdrawal = (e: React.FormEvent) => {
        e.preventDefault();
        const formData = new FormData(withdrawalFormRef.current!);
        const amount = Number(formData.get('amount'));

        if (amount > currentBalance) {
            setToastMessage(`لا يمكن السحب. الرصيد ${formatCurrency(currentBalance)} وهو أقل من المبلغ المطلوب ${formatCurrency(amount)}.`);
            return;
        }

        const newTransaction: ManualTransaction = {
            id: Date.now().toString(),
            date: new Date().toISOString().split('T')[0],
            type: 'withdrawal',
            description: formData.get('description') as string,
            amount: amount,
        };
        setManualTransactions(prev => [newTransaction, ...prev]);
        setToastMessage(`تم تسجيل سحب بمبلغ ${formatCurrency(newTransaction.amount)}`);
        setWithdrawalModalOpen(false);
    };
    
    const handleResetTransactions = () => {
        setManualTransactions([]);
        setToastMessage("تم حذف جميع الإيداعات والمسحوبات اليدوية.");
        setResetModalOpen(false);
    };

    const openEditModal = (transaction: ManualTransaction) => {
        setSelectedTransaction(transaction);
        setEditModalOpen(true);
    };

    const openDeleteModal = (transaction: ManualTransaction) => {
        setSelectedTransaction(transaction);
        setDeleteModalOpen(true);
    };

    const handleConfirmDelete = () => {
        if (!selectedTransaction) return;
        setManualTransactions(prev => prev.filter(t => t.id !== selectedTransaction.id));
        setToastMessage("تم حذف الحركة بنجاح.");
        setDeleteModalOpen(false);
        setSelectedTransaction(null);
    };

    const handleConfirmEdit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedTransaction || !editFormRef.current) return;

        const formData = new FormData(editFormRef.current);
        const amount = Number(formData.get('amount'));
        const description = (formData.get('description') as string).trim();

        if (amount <= 0 || !description) {
            setToastMessage("يرجى إدخال مبلغ ووصف صحيحين.");
            return;
        }

        const diff = amount - selectedTransaction.amount;
        if (selectedTransaction.type === 'withdrawal' && diff > 0 && diff > currentBalance) {
            setToastMessage(`لا يمكن تعديل السحب. الرصيد الحالي (${formatCurrency(currentBalance)}) غير كافٍ لتغطية الزيادة (${formatCurrency(diff)}).`);
            return;
        }

        setManualTransactions(prev => prev.map(t =>
            t.id === selectedTransaction.id
                ? { ...t, amount, description }
                : t
        ));

        setToastMessage("تم تعديل الحركة بنجاح.");
        setEditModalOpen(false);
        setSelectedTransaction(null);
    };

    const getTypeStyle = (type: string) => {
        switch (type) {
            case 'sale': return 'bg-green-500/20 text-green-300';
            case 'deposit': return 'bg-blue-500/20 text-blue-300';
            case 'withdrawal': return 'bg-red-500/20 text-red-300';
            default: return 'bg-slate-600/20 text-slate-300';
        }
    };
    const getAmountStyle = (type: string) => {
         switch (type) {
            case 'sale': return 'text-green-400';
            case 'deposit': return 'text-blue-400';
            case 'withdrawal': return 'text-red-400';
            default: return '';
        }
    }
     const getTypeTranslation = (type: string) => {
        switch (type) {
            case 'sale': return 'مبيعات';
            case 'deposit': return 'إيداع';
            case 'withdrawal': return 'سحب';
            default: return type;
        }
    }

    return (
        <div>
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
                <h1 className="text-3xl font-bold text-cyan-400">الخزنة</h1>
                <div className="flex flex-wrap gap-4 w-full lg:w-auto">
                    <button onClick={() => setDepositModalOpen(true)} className="flex-1 lg:flex-none justify-center items-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md transition-colors flex gap-2">
                        <PlusIcon />
                        إضافة إيداع
                    </button>
                    <button onClick={() => setWithdrawalModalOpen(true)} className="flex-1 lg:flex-none justify-center items-center bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition-colors flex gap-2">
                        <MinusIcon />
                        تسجيل سحب
                    </button>
                    <button onClick={() => setResetModalOpen(true)} className="flex-1 lg:flex-none justify-center items-center bg-amber-600 hover:bg-amber-700 text-white font-bold py-2 px-4 rounded-md transition-colors flex gap-2">
                        <TrashIcon className="h-5 w-5" />
                        تصفير
                    </button>
                </div>
            </div>

             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-slate-800 rounded-lg shadow-lg p-6">
                    <h2 className="text-lg text-slate-400">إجمالي المبيعات النقدية</h2>
                    <p className="text-2xl font-bold text-green-400">{formatCurrency(totalCashSales)} جنيه</p>
                </div>
                <div className="bg-slate-800 rounded-lg shadow-lg p-6">
                    <h2 className="text-lg text-slate-400">إجمالي الإيداعات</h2>
                    <p className="text-2xl font-bold text-blue-400">{formatCurrency(totalDeposits)} جنيه</p>
                </div>
                 <div className="bg-slate-800 rounded-lg shadow-lg p-6">
                    <h2 className="text-lg text-slate-400">إجمالي المسحوبات</h2>
                    <p className="text-2xl font-bold text-red-400">{formatCurrency(totalWithdrawals)} جنيه</p>
                </div>
                 <div className="bg-cyan-900/50 border-2 border-cyan-600 rounded-lg shadow-lg p-6">
                    <h2 className="text-lg text-cyan-300">الرصيد الحالي في الخزنة</h2>
                    <p className="text-3xl font-bold text-white">{formatCurrency(currentBalance)} جنيه</p>
                </div>
            </div>
            
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mt-8 mb-4 gap-4">
                <h2 className="text-2xl font-bold text-cyan-300">سجل حركات الخزنة</h2>
                <input
                    type="text"
                    placeholder="ابحث بالوصف أو التاريخ..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full lg:w-1/3 p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                />
            </div>
             <div className="bg-slate-800 rounded-lg shadow-lg overflow-x-auto">
                <table className="w-full text-right min-w-[700px]">
                    <thead className="bg-slate-700">
                        <tr>
                            <th className="p-4">التاريخ</th>
                            <th className="p-4">النوع</th>
                            <th className="p-4">الوصف</th>
                            <th className="p-4">المبلغ</th>
                            <th className="p-4">إجراءات</th>
                        </tr>
                    </thead>
                    <tbody>
                        {displayedLog.length > 0 ? displayedLog.map(entry => (
                            <tr key={entry.id} className="border-b border-slate-700 last:border-b-0 hover:bg-slate-700/50">
                                <td className="p-4 text-slate-400">{entry.date}</td>
                                <td className="p-4">
                                    <span className={`px-3 py-1 text-xs rounded-full font-semibold ${getTypeStyle(entry.type)}`}>
                                        {getTypeTranslation(entry.type)}
                                    </span>
                                </td>
                                <td className="p-4">{entry.description}</td>
                                <td className={`p-4 font-bold ${getAmountStyle(entry.type)}`}>
                                   {entry.type === 'withdrawal' ? '-' : '+'} {formatCurrency(entry.amount)} جنيه
                                </td>
                                <td className="p-4">
                                    {entry.type !== 'sale' && (
                                        <div className="flex items-center gap-2">
                                            <button onClick={() => openEditModal(entry as ManualTransaction)} title="تعديل" className="p-2 bg-blue-600/80 hover:bg-blue-700/80 text-white rounded-md transition-colors">
                                                <PencilIcon />
                                            </button>
                                            <button onClick={() => openDeleteModal(entry as ManualTransaction)} title="حذف" className="p-2 bg-red-600/80 hover:bg-red-700/80 text-white rounded-md transition-colors">
                                                <TrashIcon />
                                            </button>
                                        </div>
                                    )}
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={5} className="text-center p-8 text-slate-400">
                                    {searchTerm ? 'لا توجد حركات تطابق بحثك.' : 'لا توجد حركات مسجلة في الخزنة بعد.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
            <LoadMoreButton onClick={() => setDisplayLimit(prev => prev + 50)} remaining={filteredLog.length - displayedLog.length} />

            {/* Modals for Treasury Page... */}
             <Modal isOpen={isDepositModalOpen} onClose={() => setDepositModalOpen(false)} title="إضافة إيداع جديد">
                <form ref={depositFormRef} onSubmit={handleAddDeposit} className="space-y-4">
                    <input name="amount" type="number" step="0.01" min="0.01" placeholder="المبلغ" required className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                    <input name="description" type="text" placeholder="الوصف (مثال: رأس مال إضافي)" required className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                    <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md transition-colors">إضافة إيداع</button>
                </form>
            </Modal>
            
            <Modal isOpen={isWithdrawalModalOpen} onClose={() => setWithdrawalModalOpen(false)} title="تسجيل عملية سحب">
                <form ref={withdrawalFormRef} onSubmit={handleAddWithdrawal} className="space-y-4">
                    <input name="amount" type="number" step="0.01" min="0.01" placeholder="المبلغ" required className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                    <input name="description" type="text" placeholder="الوصف (مثال: مصاريف شخصية)" required className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                    <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition-colors">تسجيل سحب</button>
                </form>
            </Modal>

            <Modal isOpen={isResetModalOpen} onClose={() => setResetModalOpen(false)} title="تأكيد تصفير الحركات اليدوية">
                <div className="space-y-6">
                    <p className="text-slate-300">هل أنت متأكد أنك تريد حذف جميع عمليات الإيداع والسحب اليدوية؟ سيتم تصفير قيم الإيداعات والمسحوبات، وسيصبح رصيد الخزنة مساوياً لإجمالي المبيعات النقدية فقط. لا يمكن التراجع عن هذا الإجراء.</p>
                    <div className="flex justify-end gap-4">
                        <button onClick={() => setResetModalOpen(false)} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-md transition-colors">إلغاء</button>
                        <button onClick={handleResetTransactions} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition-colors">نعم، حذف</button>
                    </div>
                </div>
            </Modal>

            <Modal isOpen={isEditModalOpen} onClose={() => setEditModalOpen(false)} title="تعديل حركة مالية">
                {selectedTransaction && (
                    <form ref={editFormRef} onSubmit={handleConfirmEdit} className="space-y-4">
                        <input name="amount" type="number" step="0.01" min="0.01" placeholder="المبلغ" required defaultValue={selectedTransaction.amount} className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                        <input name="description" type="text" placeholder="الوصف" required defaultValue={selectedTransaction.description} className="w-full p-2 bg-slate-700 border border-slate-600 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none" />
                        <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-2 px-4 rounded-md transition-colors">حفظ التعديلات</button>
                    </form>
                )}
            </Modal>
            
            <Modal isOpen={isDeleteModalOpen} onClose={() => setDeleteModalOpen(false)} title={`تأكيد حذف الحركة`}>
                <div className="space-y-6">
                    <p className="text-slate-300">هل أنت متأكد أنك تريد حذف هذه الحركة؟</p>
                    {selectedTransaction && (
                         <div className="bg-slate-700/50 p-3 rounded-md text-right">
                             <p><span className="font-semibold">النوع:</span> {getTypeTranslation(selectedTransaction.type)}</p>
                             <p><span className="font-semibold">الوصف:</span> {selectedTransaction.description}</p>
                             <p><span className="font-semibold">المبلغ:</span> {formatCurrency(selectedTransaction.amount)} جنيه</p>
                         </div>
                    )}
                    <p className="text-amber-300 text-sm">لا يمكن التراجع عن هذا الإجراء.</p>
                    <div className="flex justify-end gap-4">
                        <button onClick={() => setDeleteModalOpen(false)} className="bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-md transition-colors">إلغاء</button>
                        <button onClick={handleConfirmDelete} className="bg-red-600 hover:bg-red-700 text-white font-bold py-2 px-4 rounded-md transition-colors">نعم، حذف</button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

// ... Remaining Pages components (SalesLogPage, InventoryCountPage, LowStockPage)

const SalesLogPage: React.FC<{ invoices: Invoice[], manualTransactions: ManualTransaction[] }> = ({ invoices, manualTransactions }) => {
    // ... logic ...
    const [searchTerm, setSearchTerm] = useState('');
    const [displayLimit, setDisplayLimit] = useState(20);

    useEffect(() => {
        setDisplayLimit(20);
    }, [searchTerm]);

    const salesByDay = useMemo(() => {
        const dailyData: { [date: string]: { total: number; profit: number; items: { [productName: string]: { quantity: number; total: number } } } } = {};

        invoices.forEach(invoice => {
            const date = invoice.date;
            if (!dailyData[date]) {
                dailyData[date] = { total: 0, profit: 0, items: {} };
            }
            dailyData[date].total += invoice.totalAmount;
            dailyData[date].profit += invoice.totalProfit || 0;

            invoice.items.forEach(item => {
                if (!dailyData[date].items[item.productName]) {
                    dailyData[date].items[item.productName] = { quantity: 0, total: 0 };
                }
                dailyData[date].items[item.productName].quantity += item.quantity;
                dailyData[date].items[item.productName].total += item.quantity * item.price;
            });
        });

        return Object.entries(dailyData).map(([date, data]) => ({
            date,
            total: data.total,
            profit: data.profit,
            items: Object.entries(data.items).map(([productName, itemData]) => ({
                productName,
                quantity: itemData.quantity,
                total: itemData.total,
            })).sort((a,b) => b.quantity - a.quantity)
        }));
    }, [invoices]);

    const returnsByDay = useMemo(() => {
        const dailyReturns: { [date: string]: { total: number } } = {};
        
        manualTransactions
            .filter(t => t.type === 'withdrawal' && t.description.startsWith('مرتجع من فاتورة'))
            .forEach(t => {
                const date = t.date;
                if (!dailyReturns[date]) {
                    dailyReturns[date] = { total: 0 };
                }
                dailyReturns[date].total += t.amount;
            });

        return dailyReturns;
    }, [manualTransactions]);

    const unifiedLogByDay = useMemo(() => {
        const allDates = new Set([...salesByDay.map(s => s.date), ...Object.keys(returnsByDay)]);
        const sortedDates = Array.from(allDates).sort((a, b) => new Date(b).getTime() - new Date(a).getTime());

        return sortedDates.map(date => {
            const saleData = salesByDay.find(s => s.date === date);
            const returnData = returnsByDay[date];
            
            return {
                date,
                grossSales: saleData?.total || 0,
                profit: saleData?.profit || 0,
                returns: returnData?.total || 0,
                netSales: (saleData?.total || 0) - (returnData?.total || 0),
                items: saleData?.items || []
            };
        });
    }, [salesByDay, returnsByDay]);

    const filteredLogByDay = useMemo(() => {
        if (!searchTerm.trim()) {
            return unifiedLogByDay;
        }
        const lowercasedTerm = searchTerm.toLowerCase().trim();
        return unifiedLogByDay.filter(day => {
            const dateMatch = day.date.includes(lowercasedTerm);
            const productMatch = day.items.some(item =>
                item.productName.toLowerCase().includes(lowercasedTerm)
            );
            return dateMatch || productMatch;
        });
    }, [unifiedLogByDay, searchTerm]);
    
    const displayedLogByDay = useMemo(() => filteredLogByDay.slice(0, displayLimit), [filteredLogByDay, displayLimit]);

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6 text-cyan-400">سجل المبيعات اليومي</h1>

            <div className="mb-6">
                <input
                    type="text"
                    placeholder="ابحث بالتاريخ أو باسم المنتج..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full p-3 bg-slate-800 border border-slate-700 rounded-md focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                />
            </div>
            
            {displayedLogByDay.length === 0 ? (
                <div className="text-center py-16 bg-slate-800 rounded-lg">
                    <p className="text-slate-400">
                        {searchTerm ? 'لا توجد مبيعات تطابق بحثك.' : 'لا توجد مبيعات مسجلة حتى الآن.'}
                    </p>
                </div>
            ) : (
                <div className="space-y-8">
                    {displayedLogByDay.map(day => (
                        <div key={day.date} className="bg-slate-800 rounded-lg shadow-lg p-6">
                            <div className="flex flex-col lg:flex-row justify-between lg:items-center mb-4 border-b border-slate-700 pb-3 gap-4">
                                <h2 className="text-xl font-bold text-cyan-300">
                                    {new Date(day.date).toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                                </h2>
                                <div className="text-left space-y-2 bg-slate-900/50 p-3 rounded-md w-full lg:w-auto">
                                    <div className='flex justify-between items-center gap-4'>
                                        <span className="text-slate-400 text-sm">إجمالي المبيعات</span>
                                        <span className="font-bold text-green-400">{formatCurrency(day.grossSales)} جنيه</span>
                                    </div>
                                     <div className='flex justify-between items-center gap-4'>
                                        <span className="text-slate-400 text-sm">إجمالي الربح</span>
                                        <span className="font-bold text-teal-400">{formatCurrency(day.profit)} جنيه</span>
                                    </div>
                                    {day.returns > 0 && (
                                        <div className='flex justify-between items-center gap-4'>
                                            <span className="text-slate-400 text-sm">إجمالي المرتجعات</span>
                                            <span className="font-bold text-red-400">- {formatCurrency(day.returns)} جنيه</span>
                                        </div>
                                    )}
                                    <div className='flex justify-between items-center gap-4 border-t border-slate-700 pt-2'>
                                        <span className="text-slate-300 font-bold text-sm">صافي المبيعات</span>
                                        <span className="text-lg font-bold text-white">{formatCurrency(day.netSales)} جنيه</span>
                                    </div>
                                </div>
                            </div>
                            {day.items.length > 0 ? (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-right min-w-[500px]">
                                        <thead className="border-b border-slate-600">
                                            <tr>
                                                <th className="p-3">المنتج</th>
                                                <th className="p-3 text-center">الكمية المباعة</th>
                                                <th className="p-3">إجمالي السعر</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {day.items.map((item, index) => (
                                                <tr key={index} className="border-b border-slate-700 last:border-b-0">
                                                    <td className="p-3 font-semibold">{item.productName}</td>
                                                    <td className="p-3 text-center">{item.quantity}</td>
                                                    <td className="p-3 text-cyan-400">{formatCurrency(item.total)} جنيه</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <p className="text-center text-slate-500 py-4">لا توجد أصناف مبيعات لهذا اليوم (يوجد مرتجع فقط).</p>
                            )}
                        </div>
                    ))}
                     <LoadMoreButton onClick={() => setDisplayLimit(prev => prev + 20)} remaining={filteredLogByDay.length - displayedLogByDay.length} />
                </div>
            )}
        </div>
    );
};

interface InventoryCountPageProps {
    products: Product[];
}

const InventoryCountPage: React.FC<InventoryCountPageProps> = ({ products }) => {
    // ... logic ...
    const [displayLimit, setDisplayLimit] = useState(50);
    const displayedProducts = useMemo(() => products.filter(p => p.category !== 'inventory_adjustment').slice(0, displayLimit), [products, displayLimit]);
    const filteredCount = products.filter(p => p.category !== 'inventory_adjustment').length;

    const totalValue = useMemo(() => products.reduce((total, product) => {
        if ((product.trackingMethod ?? 'quantity') === 'value') {
            return total + product.quantity;
        }
        if (product.category === 'inventory_adjustment') {
             return total + product.price;
        }
        return total + (product.price * product.quantity);
    }, 0), [products]);

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6 text-cyan-400">جرد المخازن</h1>
            <div className="bg-slate-800 rounded-lg shadow-lg overflow-x-auto">
                <table className="w-full text-right min-w-[600px]">
                    <thead className="bg-slate-700">
                        <tr>
                            <th className="p-4">المنتج</th>
                            <th className="p-4">الكمية / القيمة</th>
                            <th className="p-4">سعر الوحدة</th>
                            <th className="p-4">إجمالي</th>
                        </tr>
                    </thead>
                    <tbody>
                        {displayedProducts.map(product => {
                            const trackingMethod = product.trackingMethod ?? 'quantity';
                            return (
                            <tr key={product.id} className="border-b border-slate-700 last:border-b-0 hover:bg-slate-700/50">
                                <td className="p-4 font-semibold">{product.name}</td>
                                <td className="p-4">
                                     {trackingMethod === 'quantity' ? product.quantity.toLocaleString('en-US') : `${formatCurrency(product.quantity)} جنيه`}
                                </td>
                                <td className="p-4">
                                    {trackingMethod === 'quantity' ? `${formatCurrency(product.price)} جنيه` : '---'}
                                </td>
                                <td className="p-4 text-cyan-400 font-semibold">
                                    {formatCurrency(trackingMethod === 'quantity' ? product.quantity * product.price : product.quantity)} جنيه
                                </td>
                            </tr>
                        )})}
                    </tbody>
                </table>
            </div>
            <LoadMoreButton onClick={() => setDisplayLimit(prev => prev + 50)} remaining={filteredCount - displayedProducts.length} />

            <div className="mt-8">
                <div className="bg-slate-800 rounded-lg shadow-lg p-8 max-w-lg mx-auto text-center">
                    <h2 className="text-xl text-slate-400 mb-4">القيمة الإجمالية الكلية للمخزون</h2>
                    <p className="text-5xl font-bold text-green-400">{formatCurrency(totalValue)} جنيه</p>
                </div>
            </div>
        </div>
    );
};

interface LowStockPageProps {
    products: Product[];
    cartonsToOrder: CartonsToOrderState;
    setCartonsToOrder: React.Dispatch<React.SetStateAction<CartonsToOrderState>>;
}

const LowStockPage: React.FC<LowStockPageProps> = ({ products, cartonsToOrder, setCartonsToOrder }) => {
    // ... logic ...
    const [displayLimit, setDisplayLimit] = useState(50);

    const lowStockProducts = useMemo(() => {
        return products
            .filter(p => 
                (p.trackingMethod ?? 'quantity') === 'quantity' && 
                p.minQuantity !== undefined && 
                p.quantity <= p.minQuantity
            )
            .sort((a, b) => {
                const nameComparison = a.name.localeCompare(b.name, 'ar');
                if (nameComparison !== 0) {
                    return nameComparison;
                }
                const aNeeded = a.minQuantity! - a.quantity;
                const bNeeded = b.minQuantity! - b.quantity;
                return bNeeded - aNeeded;
            });
    }, [products]);
    
    const displayedLowStockProducts = useMemo(() => lowStockProducts.slice(0, displayLimit), [lowStockProducts, displayLimit]);

    const handleCartonsChange = (productId: string, value: string) => {
        const numValue = value === '' ? '' : parseInt(value, 10);
        if (value === '' || (typeof numValue === 'number' && !isNaN(numValue) && numValue >= 0)) {
            setCartonsToOrder(prev => ({
                ...prev,
                [productId]: numValue
            }));
        }
    };

    const totalRestockCost = useMemo(() => {
        return lowStockProducts.reduce((total, product) => {
            const userSpecifiedCartons = cartonsToOrder[product.id];

            if (userSpecifiedCartons !== undefined && userSpecifiedCartons !== '' && userSpecifiedCartons > 0) {
                // Use user-defined carton count
                const costForProduct = (userSpecifiedCartons as number) * (product.pricePerCarton ?? 0);
                return total + costForProduct;
            } else {
                // Use original logic if user hasn't specified
                const requiredPieces = (product.minQuantity ?? 0) - product.quantity;
                if (requiredPieces <= 0) {
                    return total;
                }

                const piecesInCarton = (product.boxesPerCarton ?? 0) * (product.piecesPerBox ?? 0);
                if (piecesInCarton > 0 && product.pricePerCarton) {
                    const defaultCartonsToOrder = Math.ceil(requiredPieces / piecesInCarton);
                    const costForProduct = defaultCartonsToOrder * product.pricePerCarton;
                    return total + costForProduct;
                }
            }

            return total;
        }, 0);
    }, [lowStockProducts, cartonsToOrder]);

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6 text-cyan-400">كشف النواقص</h1>
            
            {lowStockProducts.length === 0 ? (
                <div className="text-center py-16 bg-slate-800 rounded-lg">
                    <CheckCircleIcon className="h-16 w-16 mx-auto text-green-400 mb-4" />
                    <h2 className="2xl font-bold">المخزون بحالة جيدة!</h2>
                    <p className="text-slate-400 mt-2">لا توجد أصناف وصلت للحد الأدنى للطلب حالياً.</p>
                </div>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div className="bg-slate-800 rounded-lg shadow-lg p-6">
                            <h2 className="text-lg text-slate-400">عدد الأصناف التي تحتاج لإعادة طلب</h2>
                            <p className="text-3xl font-bold text-amber-400">{lowStockProducts.length} صنف</p>
                        </div>
                        <div className="bg-slate-800 rounded-lg shadow-lg p-6">
                            <h2 className="text-lg text-slate-400">إجمالي تكلفة النواقص (تقريبي)</h2>
                            <p className="text-3xl font-bold text-green-400">{formatCurrency(totalRestockCost)} جنيه</p>
                        </div>
                    </div>

                    <div className="bg-slate-800 rounded-lg shadow-lg overflow-x-auto">
                        <table className="w-full text-right min-w-[800px]">
                            <thead className="bg-slate-700">
                                <tr>
                                    <th className="p-4">المنتج</th>
                                    <th className="p-4">الفئة</th>
                                    <th className="p-4">الكمية الحالية</th>
                                    <th className="p-4">الحد الأدنى</th>
                                    <th className="p-4">الكمية المطلوبة</th>
                                    <th className="p-4">سعر الكرتونة</th>
                                    <th className="p-4">الكراتين المطلوبة</th>
                                    <th className="p-4">التكلفة</th>
                                </tr>
                            </thead>
                            <tbody>
                                {displayedLowStockProducts.map(product => {
                                    const requiredQuantity = product.minQuantity! - product.quantity;
                                    const piecesInCarton = (product.boxesPerCarton ?? 0) * (product.piecesPerBox ?? 0);
                                    const defaultCartons = (piecesInCarton > 0) ? Math.ceil(Math.max(0, requiredQuantity) / piecesInCarton) : 0;
                                    
                                    const userSpecifiedCartons = cartonsToOrder[product.id];
                                    const cartonsForCalc = (userSpecifiedCartons !== undefined && userSpecifiedCartons !== '' && userSpecifiedCartons > 0)
                                        ? userSpecifiedCartons as number
                                        : defaultCartons;
                                    
                                    const cost = (product.pricePerCarton ?? 0) * cartonsForCalc;
                                    
                                    return (
                                        <tr key={product.id} className={`border-b border-slate-700 last:border-b-0 hover:bg-slate-700/50 ${product.quantity === 0 ? 'bg-red-900/60' : 'bg-red-900/30'}`}>
                                            <td className="p-4 font-semibold">{product.name}</td>
                                            <td className="p-4 text-slate-400">{product.category}</td>
                                            <td className="p-4 font-bold text-center">{product.quantity}</td>
                                            <td className="p-4 text-center">{product.minQuantity}</td>
                                            <td className="p-4 font-bold text-center text-cyan-300">{requiredQuantity > 0 ? requiredQuantity : 0}</td>
                                            <td className="p-4 text-slate-300 text-center">{product.pricePerCarton ? `${formatCurrency(product.pricePerCarton)}` : '---'}</td>
                                            <td className="p-4 w-32">
                                                <input
                                                    type="number"
                                                    value={cartonsToOrder[product.id] ?? ''}
                                                    onChange={(e) => handleCartonsChange(product.id, e.target.value)}
                                                    placeholder={defaultCartons.toString()}
                                                    className="w-24 p-1 bg-slate-600 border border-slate-500 rounded-md text-center"
                                                    min="0"
                                                    disabled={!product.pricePerCarton}
                                                />
                                            </td>
                                            <td className="p-4 font-bold text-cyan-300 text-center">
                                                {formatCurrency(cost)}
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                    <LoadMoreButton onClick={() => setDisplayLimit(prev => prev + 50)} remaining={lowStockProducts.length - displayedLowStockProducts.length} />
                </>
            )}
        </div>
    );
};


// --- Main App Component ---
const Toast: React.FC<{ message: string; onDismiss: () => void }> = ({ message, onDismiss }) => {
    useEffect(() => {
        const timer = setTimeout(onDismiss, 3000);
        return () => clearTimeout(timer);
    }, [onDismiss]);

    return (
        <div className="fixed top-5 right-5 bg-cyan-500 text-white py-3 px-6 rounded-lg shadow-lg z-[60] animate-fade-in-down" role="status" aria-live="polite">
            {message}
            <style>{`
                @keyframes fade-in-down {
                    from { opacity: 0; transform: translateY(-20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in-down {
                    animation: fade-in-down 0.3s ease-out forwards;
                }
            `}</style>
        </div>
    );
};

export default function App() {
    const [products, setProducts] = useState<Product[]>(() => loadFromLocalStorage('products', initialProducts));
    const [expenses, setExpenses] = useState<Expense[]>(() => loadFromLocalStorage('expenses', initialExpenses));
    const [invoices, setInvoices] = useState<Invoice[]>(() => loadFromLocalStorage('invoices', initialInvoices));
    const [debtLog, setDebtLog] = useState<DebtLogEntry[]>(() => loadFromLocalStorage('debtLog', initialDebtLog));
    const [manualTransactions, setManualTransactions] = useState<ManualTransaction[]>(() => loadFromLocalStorage('manualTransactions', initialManualTransactions));
    const [soundSettings, setSoundSettings] = useState<SoundSettings>(() => loadFromLocalStorage('soundSettings', initialSoundSettings));
    const [cartonsToOrder, setCartonsToOrder] = useState<CartonsToOrderState>(() => loadFromLocalStorage('cartonsToOrder', initialCartonsToOrder));
    const [autoDownloadBackupConfig, setAutoDownloadBackupConfig] = useState<AutoDownloadBackupConfig>(() => loadFromLocalStorage('autoDownloadBackupConfig', initialAutoDownloadBackupConfig));

    const [toastMessage, setToastMessage] = useState<string>('');

    // --- Sidebar State ---
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    const addDebtLogEntry = useCallback((entry: Omit<DebtLogEntry, 'id' | 'timestamp'>) => {
        setDebtLog(prev => [{ id: Date.now().toString(), timestamp: new Date().toISOString(), ...entry }, ...prev]);
    }, [setDebtLog]);

    // Sync state across multiple tabs logic ... (kept same)
    useEffect(() => {
        const handleStorageChange = (event: StorageEvent) => {
            const { key, newValue } = event;
            if (newValue === null) return;
            try {
                const parsedValue = JSON.parse(newValue);
                switch (key) {
                    case 'products': setProducts(parsedValue); break;
                    case 'expenses': setExpenses(parsedValue); break;
                    case 'invoices': setInvoices(parsedValue); break;
                    case 'debtLog': setDebtLog(parsedValue); break;
                    case 'manualTransactions': setManualTransactions(parsedValue); break;
                    case 'soundSettings': setSoundSettings(parsedValue); break;
                    case 'cartonsToOrder': setCartonsToOrder(parsedValue); break;
                    case 'autoDownloadBackupConfig': setAutoDownloadBackupConfig(parsedValue); break;
                    default: break;
                }
            } catch (error) { console.error(`Could not sync state for key: ${key}`, error); }
        };
        window.addEventListener('storage', handleStorageChange);
        return () => { window.removeEventListener('storage', handleStorageChange); };
    }, []);

    // Save state to localStorage logic ... (kept same)
    useEffect(() => { localStorage.setItem('products', JSON.stringify(products)); }, [products]);
    useEffect(() => { localStorage.setItem('expenses', JSON.stringify(expenses)); }, [expenses]);
    useEffect(() => { localStorage.setItem('invoices', JSON.stringify(invoices)); }, [invoices]);
    useEffect(() => { localStorage.setItem('debtLog', JSON.stringify(debtLog)); }, [debtLog]);
    useEffect(() => { localStorage.setItem('manualTransactions', JSON.stringify(manualTransactions)); }, [manualTransactions]);
    useEffect(() => { localStorage.setItem('soundSettings', JSON.stringify(soundSettings)); }, [soundSettings]);
    useEffect(() => { localStorage.setItem('cartonsToOrder', JSON.stringify(cartonsToOrder)); }, [cartonsToOrder]);
    useEffect(() => { localStorage.setItem('autoDownloadBackupConfig', JSON.stringify(autoDownloadBackupConfig)); }, [autoDownloadBackupConfig]);

    const [cart, setCart] = useState<CartItem[]>([]);

    const lowStockCount = useMemo(() => {
        return products.filter(p => 
            (p.trackingMethod ?? 'quantity') === 'quantity' && 
            p.minQuantity !== undefined && 
            p.quantity <= p.minQuantity
        ).length;
    }, [products]);

    // Auto-download backup logic ... (kept same)
    useEffect(() => {
        let interval: number | undefined;
        if (autoDownloadBackupConfig.isEnabled && autoDownloadBackupConfig.encryptionPassword) {
            const lastDownloadTimestamp = autoDownloadBackupConfig.lastDownloadTimestamp ? new Date(autoDownloadBackupConfig.lastDownloadTimestamp).getTime() : 0;
            const now = Date.now();
            const twoHours = 2 * 60 * 60 * 1000;
            const scheduleDownload = async () => {
                const data = { products, expenses, invoices, debtLog, manualTransactions, soundSettings, cartonsToOrder, autoDownloadBackupConfig };
                let jsonString = JSON.stringify(data, null, 2);
                try {
                    jsonString = await encryptData(jsonString, autoDownloadBackupConfig.encryptionPassword!);
                } catch (error) {
                    console.error("Auto-download backup encryption failed:", error);
                    setToastMessage("فشل تشفير النسخ الاحتياطي التلقائي. يرجى التحقق من كلمة المرور.");
                    return;
                }
                const blob = new Blob([jsonString], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement("a");
                link.href = url;
                const date = new Date().toISOString().split('T')[0];
                link.download = `auto-backup-${date}-encrypted.json`;
                link.click();
                URL.revokeObjectURL(url);
                setAutoDownloadBackupConfig(prev => ({ ...prev, lastDownloadTimestamp: new Date().toISOString() }));
                setToastMessage("تم تنزيل نسخة احتياطية تلقائية مشفرة.");
            };
            const initialDelay = Math.max(0, lastDownloadTimestamp + twoHours - now);
            const timeout = setTimeout(() => {
                scheduleDownload();
                interval = window.setInterval(scheduleDownload, twoHours);
            }, initialDelay);
            return () => {
                clearTimeout(timeout);
                if (interval) clearInterval(interval);
            };
        } else {
            if (interval) { clearInterval(interval); interval = undefined; }
        }
    }, [autoDownloadBackupConfig, products, expenses, invoices, debtLog, manualTransactions, soundSettings, cartonsToOrder, setAutoDownloadBackupConfig, setToastMessage]);

    const [isTreasuryLocked, setIsTreasuryLocked] = useState(true);
    const [isInventoryLocked, setIsInventoryLocked] = useState(true);
    const [isDataManagementLocked, setIsDataManagementLocked] = useState(true);

    return (
        <HashRouter>
            <div className="flex min-h-screen bg-slate-900 text-slate-100 font-sans overflow-hidden">
                {/* Mobile Header */}
                <div className="lg:hidden fixed top-0 left-0 right-0 bg-slate-800 p-4 z-40 flex justify-between items-center shadow-md h-16">
                    <h1 className="text-xl font-bold text-cyan-400">إدارة المبيعات</h1>
                    <button onClick={() => setIsSidebarOpen(true)} className="text-slate-300 hover:text-white p-2">
                        <MenuIcon />
                    </button>
                </div>

                {/* Sidebar Overlay */}
                {isSidebarOpen && (
                    <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setIsSidebarOpen(false)} />
                )}

                {/* Sidebar */}
                <aside className={`
                    fixed top-0 bottom-0 right-0 w-64 bg-slate-800 z-50 transition-transform duration-300 ease-in-out shadow-2xl
                    lg:static lg:translate-x-0 lg:shadow-none
                    ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'}
                `}>
                    <Nav lowStockCount={lowStockCount} onClose={() => setIsSidebarOpen(false)} />
                </aside>

                {/* Main Content */}
                <main className="flex-grow p-4 lg:p-6 mt-16 lg:mt-0 overflow-y-auto h-[calc(100vh-4rem)] lg:h-auto w-full">
                    <Routes>
                        <Route path="/" element={<SalesPage 
                            products={products} setProducts={setProducts} 
                            invoices={invoices} setInvoices={setInvoices} 
                            setToastMessage={setToastMessage} addDebtLogEntry={addDebtLogEntry}
                            cart={cart} setCart={setCart} soundSettings={soundSettings}
                        />} />
                        <Route path="/returns" element={<ReturnsPage 
                            invoices={invoices} setInvoices={setInvoices} 
                            products={products} setProducts={setProducts} 
                            setManualTransactions={setManualTransactions} setToastMessage={setToastMessage}
                            addDebtLogEntry={addDebtLogEntry}
                        />} />
                        <Route path="/inventory" element={isInventoryLocked ? <InventoryLock onUnlockSuccess={() => setIsInventoryLocked(false)} /> : <InventoryPage 
                            products={products} setProducts={setProducts} 
                            setToastMessage={setToastMessage} setManualTransactions={setManualTransactions}
                        />} />
                        <Route path="/expenses" element={<ExpensesPage 
                            expenses={expenses} setExpenses={setExpenses} setToastMessage={setToastMessage} 
                        />} />
                        <Route path="/invoices" element={<InvoicesPage 
                            invoices={invoices} setInvoices={setInvoices} 
                            setToastMessage={setToastMessage} addDebtLogEntry={addDebtLogEntry} 
                            setManualTransactions={setManualTransactions} products={products}
                        />} />
                        <Route path="/debts" element={<DebtsPage 
                            invoices={invoices} setInvoices={setInvoices} 
                            setToastMessage={setToastMessage} products={products} setProducts={setProducts}
                            addDebtLogEntry={addDebtLogEntry} setManualTransactions={setManualTransactions}
                        />} />
                        <Route path="/customer-debt-details/:customerName" element={<CustomerDebtDetailsPage 
                            invoices={invoices} 
                        />} />
                        <Route path="/debt-log" element={<DebtLogPage 
                            debtLog={debtLog} 
                        />} />
                        <Route path="/sales-log" element={<SalesLogPage 
                            invoices={invoices} manualTransactions={manualTransactions}
                        />} />
                        <Route path="/treasury" element={isTreasuryLocked ? <TreasuryLock onUnlockSuccess={() => setIsTreasuryLocked(false)} /> : <TreasuryPage 
                            invoices={invoices} manualTransactions={manualTransactions} 
                            setManualTransactions={setManualTransactions} setToastMessage={setToastMessage}
                        />} />
                        <Route path="/inventory-count" element={<InventoryCountPage 
                            products={products}
                        />} />
                        <Route path="/low-stock" element={<LowStockPage 
                            products={products} cartonsToOrder={cartonsToOrder} setCartonsToOrder={setCartonsToOrder}
                        />} />
                        <Route path="/settings" element={isDataManagementLocked ? <DataManagementLock onUnlockSuccess={() => setIsDataManagementLocked(false)} /> : <DataManagementPage 
                            products={products} expenses={expenses} invoices={invoices} 
                            debtLog={debtLog} manualTransactions={manualTransactions} 
                            soundSettings={soundSettings} cartonsToOrder={cartonsToOrder} autoDownloadBackupConfig={autoDownloadBackupConfig}
                            setProducts={setProducts} setExpenses={setExpenses} setInvoices={setInvoices} 
                            setDebtLog={setDebtLog} setManualTransactions={setManualTransactions} 
                            setSoundSettings={setSoundSettings} setCartonsToOrder={setCartonsToOrder}
                            setAutoDownloadBackupConfig={setAutoDownloadBackupConfig} setToastMessage={setToastMessage}
                        />} />
                        <Route path="/sound-settings" element={<SoundSettingsPage 
                            soundSettings={soundSettings} setSoundSettings={setSoundSettings} setToastMessage={setToastMessage}
                        />} />
                    </Routes>
                </main>
                {toastMessage && <Toast message={toastMessage} onDismiss={() => setToastMessage('')} />}
            </div>
        </HashRouter>
    );
}
