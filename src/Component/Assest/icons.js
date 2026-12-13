import {
    LayoutDashboard, Store as StoreIcon, ShoppingBag, Package, User as UserIcon, ChevronDown, ChevronUp,
    Wallet, FileSearch, LineChart, CircleUserRound, Receipt, BadgeDollarSign, ListChecks,
    CalendarClock, Boxes, Tag, Search as SearchIcon, Bell as BellIcon, SlidersHorizontal,
    ArrowUpDown, Plus, ScanLine, Pencil, Trash2, ChevronLeft, ChevronRight, Users,
} from 'lucide-react';

// Same names as before, so every page keeps working. Only the drawings changed.
export const Icons = {
    Home: LayoutDashboard,
    Order: ShoppingBag,
    Product: Package,
    User: UserIcon,
    Customers: Users,
    DownArrow: ChevronDown,
    UpArrow: ChevronUp,
    Store: StoreIcon,
    Money: Wallet,
    Report: FileSearch,
    AnalyticReport: LineChart,
    UserNav: CircleUserRound,
    Expense: Receipt,
    Sale: BadgeDollarSign,
    Task: ListChecks,
    Schedule: CalendarClock,
    Inventory: Boxes,
    Sell: Tag,
    Search: SearchIcon,
    Bell: BellIcon,
    Filter: SlidersHorizontal,
    Sort: ArrowUpDown,
    Add: Plus,
    Upload: ScanLine,
    Edit: Pencil,
    Delete: Trash2,
    Left: ChevronLeft,
    Right: ChevronRight
}
