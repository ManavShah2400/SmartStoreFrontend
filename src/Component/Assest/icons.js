import { FaStoreAlt, FaShoppingCart, FaBox, FaUser, FaChartLine, FaUserCircle, FaTasks, 
    FaDollarSign, FaBell, FaSearch, FaSort, FaPlus, FaArrowLeft, FaArrowRight} from 'react-icons/fa';
import { IoIosArrowDown, IoIosArrowUp } from "react-icons/io";
import { MdDashboard, MdPointOfSale, MdInventory, MdSell, MdUploadFile, MdModeEdit, MdDelete } from "react-icons/md";
import { TbReportSearch } from "react-icons/tb";
import { GiExpense } from "react-icons/gi";
import { AiFillSchedule } from "react-icons/ai";
import { IoFilter } from "react-icons/io5";

export const Icons ={
    Home: MdDashboard,
    Order: FaShoppingCart,
    Product: FaBox,
    User: FaUser,
    DownArrow: IoIosArrowDown,
    UpArrow: IoIosArrowUp,
    Store: FaStoreAlt,
    Money: FaDollarSign,
    Report: TbReportSearch,
    AnalyticReport: FaChartLine,
    UserNav: FaUserCircle,
    Expense: GiExpense,
    Sale: MdPointOfSale,
    Task: FaTasks,
    Schedule: AiFillSchedule,
    Inventory: MdInventory,
    Sell: MdSell,
    Search: FaSearch,
    Bell: FaBell,
    Filter: IoFilter,
    Sort: FaSort,
    Add: FaPlus,
    Upload: MdUploadFile,
    Edit: MdModeEdit,
    Delete: MdDelete,
    Left: FaArrowLeft,
    Right: FaArrowRight
}