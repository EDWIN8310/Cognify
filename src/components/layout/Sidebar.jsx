import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard,
    Upload,
    FileText,
    HelpCircle,
    Layers,
    Calendar,
    GraduationCap,
    Settings,
    ChevronLeft,
    Sparkles,
} from 'lucide-react';

const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/upload', icon: Upload, label: 'Upload Notes' },
    { to: '/summary', icon: FileText, label: 'Summary' },
    { to: '/quiz', icon: HelpCircle, label: 'Quiz' },
    { to: '/flashcards', icon: Layers, label: 'Flashcards' },
    { to: '/revision', icon: Calendar, label: 'Revision Plan' },
    { to: '/exam', icon: GraduationCap, label: 'Exam Mode' },
    { to: '/settings', icon: Settings, label: 'Settings' },
];

export default function Sidebar({ open, setOpen }) {
    const location = useLocation();

    return (
        <>
            {/* Mobile overlay */}
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/60 z-40 md:hidden"
                        onClick={() => setOpen(false)}
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <motion.aside
                initial={false}
                animate={{ width: open ? 260 : 72 }}
                transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                className={`
          fixed md:relative z-50 h-screen
          bg-dark-800 border-r border-dark-600/50
          flex flex-col
          ${open ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
          transition-transform md:transition-none
        `}
            >
                {/* Logo */}
                <div className="flex items-center gap-3 p-4 h-16 border-b border-dark-600/50">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-accent-blue flex items-center justify-center flex-shrink-0">
                        <Sparkles size={20} className="text-white" />
                    </div>
                    <AnimatePresence>
                        {open && (
                            <motion.span
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -10 }}
                                className="text-lg font-bold gradient-text whitespace-nowrap"
                            >
                                StudyGenius
                            </motion.span>
                        )}
                    </AnimatePresence>
                </div>

                {/* Navigation */}
                <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
                    {navItems.map(({ to, icon: Icon, label }) => {
                        const isActive = location.pathname === to;
                        return (
                            <NavLink
                                key={to}
                                to={to}
                                onClick={() => window.innerWidth < 768 && setOpen(false)}
                                className={`
                  flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                  transition-all duration-200 group relative
                  ${isActive
                                        ? 'bg-primary-500/15 text-primary-400'
                                        : 'text-dark-300 hover:text-dark-100 hover:bg-dark-700/50'
                                    }
                `}
                            >
                                {isActive && (
                                    <motion.div
                                        layoutId="activeTab"
                                        className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-primary-500 rounded-r-full"
                                        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                                    />
                                )}
                                <Icon size={20} className="flex-shrink-0" />
                                <AnimatePresence>
                                    {open && (
                                        <motion.span
                                            initial={{ opacity: 0, x: -10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            exit={{ opacity: 0, x: -10 }}
                                            className="whitespace-nowrap"
                                        >
                                            {label}
                                        </motion.span>
                                    )}
                                </AnimatePresence>
                                {!open && (
                                    <div className="absolute left-full ml-2 px-2 py-1 bg-dark-600 text-dark-100 text-xs rounded-lg
                    opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity whitespace-nowrap z-50">
                                        {label}
                                    </div>
                                )}
                            </NavLink>
                        );
                    })}
                </nav>

                {/* Collapse button */}
                <button
                    onClick={() => setOpen(!open)}
                    className="hidden md:flex items-center justify-center p-3 m-2 rounded-xl
            text-dark-300 hover:text-dark-100 hover:bg-dark-700/50 transition-all"
                >
                    <motion.div animate={{ rotate: open ? 0 : 180 }} transition={{ duration: 0.3 }}>
                        <ChevronLeft size={20} />
                    </motion.div>
                </button>
            </motion.aside>
        </>
    );
}
