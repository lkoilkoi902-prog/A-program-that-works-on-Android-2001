import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

const loadFromLocalStorage = <T,>(key: string, initialValue: T): T => {
    try {
        const item = window.localStorage.getItem(key);
        return item ? JSON.parse(item) : initialValue;
    } catch (error) {
        console.error(`Error loading ${key} from localStorage`, error);
        return initialValue;
    }
};

// Removed defaultPassword as we now allow first-time setup
// const defaultPassword = {
//     numbers: '1984',
//     colors: ['red', 'blue', 'green', 'yellow']
// };

const availableColors = [
    { id: 'red', name: 'أحمر', bg: 'bg-red-500' },
    { id: 'blue', name: 'أزرق', bg: 'bg-blue-500' },
    { id: 'green', name: 'أخضر', bg: 'bg-green-500' },
    { id: 'yellow', name: 'أصفر', bg: 'bg-yellow-400' },
    { id: 'purple', name: 'بنفسجي', bg: 'bg-purple-500' },
    { id: 'orange', name: 'برتقالي', bg: 'bg-orange-500' },
    { id: 'pink', name: 'وردي', bg: 'bg-pink-500' },
    { id: 'teal', name: 'تركواز', bg: 'bg-teal-500' },
];

const DataManagementLock: React.FC<{ onUnlockSuccess: () => void }> = ({ onUnlockSuccess }) => {
    type View = 'login' | 'verifyCurrent' | 'setNew';
    
    // Load dataManagementPassword, setting initialValue to null if not found
    const [dataManagementPassword, setDataManagementPassword] = useState<{numbers: string; colors: string[]} | null>(() => loadFromLocalStorage('dataManagementPassword', null));

    // Determine initial view based on whether a password exists
    const [view, setView] = useState<View>(() => dataManagementPassword ? 'login' : 'setNew');
    
    // Flag to track if the current 'setNew' view is for initial setup
    const [isInitialSetup, setIsInitialSetup] = useState<boolean>(() => dataManagementPassword === null);

    const [numberInput, setNumberInput] = useState('');
    const [selectedColors, setSelectedColors] = useState<string[]>([]);
    
    const [newNumberInput, setNewNumberInput] = useState('');
    const [newSelectedColors, setNewSelectedColors] = useState<string[]>([]);
    
    const [confirmNumberInput, setConfirmNumberInput] = useState('');
    const [confirmSelectedColors, setConfirmSelectedColors] = useState<string[]>([]);

    const [error, setError] = useState('');
    const [shake, setShake] = useState(false);
    
    const navigate = useNavigate();
    const activeInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        // Focus the input when view changes, unless it's the initial setup of a new password
        if (view === 'setNew' && isInitialSetup) {
            // No specific focus needed on number input immediately, color buttons are primary focus
            return;
        }
        activeInputRef.current?.focus();
    }, [view, isInitialSetup]);

    const triggerShake = () => {
        setShake(true);
        setTimeout(() => setShake(false), 820);
    };
    
    const handleClear = useCallback(() => {
        setNumberInput('');
        setSelectedColors([]);
        setNewNumberInput('');
        setNewSelectedColors([]);
        setConfirmNumberInput('');
        setConfirmSelectedColors([]);
        setError('');
        activeInputRef.current?.focus();
    }, []);

    const clearSelectedColors = useCallback((setColorsFn: React.Dispatch<React.SetStateAction<string[]>>) => {
        setColorsFn([]);
        setError('');
    }, []);

    const handleUnlock = () => {
        if (!dataManagementPassword) { // Should not happen if view is 'login'
            setError('لم يتم تعيين رمز لإدارة البيانات بعد.');
            return;
        }
        const isNumbersCorrect = numberInput === dataManagementPassword.numbers;
        const isColorsCorrect = JSON.stringify(selectedColors) === JSON.stringify(dataManagementPassword.colors);
        if (isNumbersCorrect && isColorsCorrect) {
            onUnlockSuccess();
        } else {
            setError('التسلسل غير صحيح. حاول مرة أخرى.');
            triggerShake();
            setTimeout(handleClear, 820);
        }
    };
    
    const handleVerify = () => {
        if (!dataManagementPassword) { // Should not happen if view is 'verifyCurrent'
            setError('خطأ: الرمز الحالي غير موجود.');
            return;
        }
        const isNumbersCorrect = numberInput === dataManagementPassword.numbers;
        const isColorsCorrect = JSON.stringify(selectedColors) === JSON.stringify(dataManagementPassword.colors);
        if (isNumbersCorrect && isColorsCorrect) {
            setView('setNew');
            handleClear();
        } else {
            setError('الرمز الحالي غير صحيح.');
            triggerShake();
            setTimeout(handleClear, 820);
        }
    };
    
    const handleSaveNewPassword = () => {
        if(newNumberInput.length < 4 || newSelectedColors.length < 4) {
             setError('الرجاء إكمال الرمز الجديد (4 أرقام و 4 ألوان).');
             triggerShake();
             return;
        }
        if(newNumberInput !== confirmNumberInput || JSON.stringify(newSelectedColors) !== JSON.stringify(confirmSelectedColors)) {
            setError('الرمزان غير متطابقين. حاول مرة أخرى.');
            triggerShake();
            setTimeout(() => {
                 setNewNumberInput('');
                 setNewSelectedColors([]);
                 setConfirmNumberInput('');
                 setConfirmSelectedColors([]);
            }, 820);
            return;
        }
        
        const newPassword = { numbers: newNumberInput, colors: newSelectedColors };
        setDataManagementPassword(newPassword); // Update password in state
        window.localStorage.setItem('dataManagementPassword', JSON.stringify(newPassword));
        
        alert('تم تغيير رمز إدارة البيانات بنجاح!');

        if (isInitialSetup) {
            onUnlockSuccess(); // Unlock immediately after first setup
        } else {
            setView('login'); // Return to login for subsequent password changes
        }
        setIsInitialSetup(false); // Mark initial setup as complete
        handleClear();
    };

    const renderPasswordInput = (
        title: string, 
        numInput: string, 
        setNumInput: (val: string) => void, 
        colors: string[], 
        setColors: React.Dispatch<React.SetStateAction<string[]>>,
        clearCurrentColors: () => void // New parameter for clearing specific colors
    ) => (
        <div>
            <h3 className="text-lg font-semibold text-slate-300 mb-3">{title}</h3>
             <input
                // Only auto-focus if not in initial setup of setNew view
                ref={view === 'login' || view === 'verifyCurrent' ? activeInputRef : undefined}
                type="password"
                pattern="\d*"
                maxLength={4}
                value={numInput}
                onChange={(e) => {
                    setError('');
                    const value = e.target.value.replace(/[^0-9]/g, '');
                    if (value.length <= 4) setNumInput(value);
                }}
                className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg text-2xl font-mono text-center tracking-[1.5em] focus:ring-2 focus:ring-cyan-500 focus:outline-none"
                placeholder="----"
                autoComplete="off"
                inputMode="numeric"
                aria-label="الرقم السري المكون من 4 أرقام"
            />
            <h3 className="text-lg font-semibold text-slate-300 mb-3 mt-4">اختر 4 ألوان بالترتيب</h3>
            <div className="grid grid-cols-4 gap-3">
                {availableColors.map(color => (
                    <button
                        key={color.id}
                        onClick={() => {
                            setError('');
                            if (colors.length < 4 && !colors.includes(color.id)) {
                                setColors(prev => [...prev, color.id]);
                            }
                        }}
                        disabled={colors.length >= 4 || colors.includes(color.id)}
                        className={`w-full h-12 rounded-lg ${color.bg} transition-transform transform hover:scale-105 disabled:opacity-30 disabled:transform-none 
                                   ${colors.includes(color.id) ? 'ring-2 ring-offset-2 ring-cyan-500 ring-offset-slate-800' : ''}`}
                        aria-label={`اختر لون ${color.name}`}
                    />
                ))}
            </div>
            {colors.length > 0 && (
                <button 
                    onClick={clearCurrentColors} 
                    className="mt-4 w-full bg-slate-700 hover:bg-slate-600 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm"
                    aria-label="مسح الألوان المختارة"
                >
                    مسح الألوان
                </button>
            )}
        </div>
    );
    
    const renderPasswordDisplay = (numInput: string, colors: string[]) => (
        <div className="bg-slate-900/50 p-4 rounded-lg mb-6 h-20 flex flex-col justify-center" aria-live="polite">
            <div className="flex justify-center items-center gap-2 mb-2">
                {Array.from({ length: 4 }).map((_, i) => (
                    <div key={`num-display-${i}`} className="w-10 h-10 bg-slate-700 rounded flex items-center justify-center text-3xl font-mono text-cyan-400" aria-label={`الرقم المدخل ${i + 1}`}>
                        {numInput[i] ? '•' : ''}
                    </div>
                ))}
            </div>
            <div className="flex justify-center items-center gap-2">
                {Array.from({ length: 4 }).map((_, i) => {
                    const colorId = colors[i];
                    const colorClass = availableColors.find(c => c.id === colorId)?.bg || 'bg-slate-700';
                    return (
                        <div key={`color-display-${i}`} className={`w-10 h-3 ${colorClass} rounded`} aria-label={`اللون المدخل ${i + 1}: ${colorId || 'فارغ'}`}></div>
                    );
                })}
            </div>
        </div>
    );

    const renderContent = () => {
        switch (view) {
            case 'login':
                return (
                    <>
                        <h1 className="text-3xl font-bold text-cyan-400 mb-2">صفحة إدارة البيانات مقفلة</h1>
                        <p className="text-slate-400 mb-6" id="login-instructions">أدخل التسلسل الرقمي واللوني الصحيح للوصول.</p>
                        {renderPasswordDisplay(numberInput, selectedColors)}
                        {error && <p className="text-red-400 mb-4 h-6" role="alert">{error}</p>}
                        {!error && <div className="h-6 mb-4"></div>}
                        {renderPasswordInput("اكتب 4 أرقام بالترتيب", numberInput, setNumberInput, selectedColors, setSelectedColors, () => clearSelectedColors(setSelectedColors))}
                        <div className="flex flex-col gap-4 mt-8">
                            <button onClick={handleUnlock} disabled={numberInput.length !== 4 || selectedColors.length !== 4} className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed text-lg" aria-describedby="login-instructions">فتح إدارة البيانات</button>
                            <div className="flex gap-4">
                                <button onClick={() => navigate(-1)} className="w-full bg-slate-600 hover:bg-slate-500 text-white font-bold py-3 px-4 rounded-lg transition-colors text-lg">الرجوع</button>
                                <button onClick={() => { setView('verifyCurrent'); handleClear(); }} className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-3 px-4 rounded-lg transition-colors text-lg">تغيير الرمز</button>
                            </div>
                        </div>
                    </>
                );
            case 'verifyCurrent':
                return (
                     <>
                        <h1 className="text-3xl font-bold text-cyan-400 mb-2">تأكيد الرمز الحالي</h1>
                        <p className="text-slate-400 mb-6" id="verify-instructions">لتغيير الرمز، يرجى إدخال الرمز الحالي أولاً.</p>
                        {renderPasswordDisplay(numberInput, selectedColors)}
                        {error && <p className="text-red-400 mb-4 h-6" role="alert">{error}</p>}
                        {!error && <div className="h-6 mb-4"></div>}
                        {renderPasswordInput("الرمز الحالي", numberInput, setNumberInput, selectedColors, setSelectedColors, () => clearSelectedColors(setSelectedColors))}
                        <div className="flex gap-4 mt-8">
                            <button onClick={handleVerify} disabled={numberInput.length !== 4 || selectedColors.length !== 4} className="w-full bg-cyan-600 hover:bg-cyan-700 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed text-lg" aria-describedby="verify-instructions">تأكيد</button>
                            <button onClick={() => { setView('login'); handleClear(); }} className="w-full bg-slate-600 hover:bg-slate-500 text-white font-bold py-3 px-4 rounded-lg transition-colors text-lg">إلغاء</button>
                        </div>
                    </>
                );
             case 'setNew':
                return (
                     <>
                        <h1 className="text-3xl font-bold text-cyan-400 mb-2">
                            {isInitialSetup ? 'تعيين رمز إدارة البيانات لأول مرة' : 'تعيين الرمز الجديد'}
                        </h1>
                        <p className="text-slate-400 mb-6" id="set-new-instructions">
                            {isInitialSetup ? 'الرجاء تعيين رمز سري جديد مكون من 4 أرقام و 4 ألوان.' : ''}
                        </p>
                         {error && <p className="text-red-400 my-4 h-6" role="alert">{error}</p>}
                        {!error && <div className="h-6 my-4"></div>}
                         <div className="space-y-4">
                             {renderPasswordDisplay(newNumberInput, newSelectedColors)}
                             {renderPasswordInput("الرمز الجديد", newNumberInput, setNewNumberInput, newSelectedColors, setNewSelectedColors, () => clearSelectedColors(setNewSelectedColors))}
                         </div>
                         <div className="border-t border-slate-700 my-6"></div>
                         <div className="space-y-4">
                             {renderPasswordDisplay(confirmNumberInput, confirmSelectedColors)}
                             {renderPasswordInput("تأكيد الرمز الجديد", confirmNumberInput, setConfirmNumberInput, confirmSelectedColors, setConfirmSelectedColors, () => clearSelectedColors(setConfirmSelectedColors))}
                         </div>
                         <div className="flex gap-4 mt-8">
                             <button onClick={handleSaveNewPassword} disabled={confirmNumberInput.length !== 4 || confirmSelectedColors.length !== 4} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:bg-slate-600 disabled:cursor-not-allowed text-lg" aria-describedby="set-new-instructions">حفظ الرمز الجديد</button>
                             <button onClick={() => { setView('login'); handleClear(); }} className="w-full bg-slate-600 hover:bg-slate-500 text-white font-bold py-3 px-4 rounded-lg transition-colors text-lg">إلغاء</button>
                         </div>
                    </>
                );
        }
    };

    return (
        <div
            className={`w-full h-full flex justify-center items-center bg-slate-900 focus:outline-none ${shake ? 'animate-shake' : ''}`}
        >
            <div className="bg-slate-800 p-8 rounded-2xl shadow-2xl border border-slate-700 w-full max-w-md text-center">
                {renderContent()}
            </div>
            <style>{`
                @keyframes shake {
                    10%, 90% { transform: translate3d(-1px, 0, 0); }
                    20%, 80% { transform: translate3d(2px, 0, 0); }
                    30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
                    40%, 60% { transform: translate3d(4px, 0, 0); }
                }
                .animate-shake {
                    animation: shake 0.82s cubic-bezier(.36,.07,.19,.97) both;
                }
            `}</style>
        </div>
    );
};

export default DataManagementLock;