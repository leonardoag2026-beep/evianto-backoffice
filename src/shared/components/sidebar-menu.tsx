import { useState, useEffect } from 'react';
import type { FunctionComponent } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from "framer-motion";
import { css } from '@emotion/css';

/* Icons */
import {
  MdTheaters,
  MdLocationOn,
  MdPerson,
  MdLogout,
  MdTask,
  MdSupervisorAccount,
  MdAccountCircle,
  MdSupportAgent,
  MdMenu,
  MdClose,
  MdExpandMore,
  MdMail,
  MdInbox,
  MdShoppingCart,
  MdMonitor,
  MdAccountBalance,
} from "react-icons/md";
import { FaMicrophone } from 'react-icons/fa';

/* Hooks */
import { useLogout } from '../../modules/backoffice-profile/hooks/backoffice-profile.hooks';
import { useCustomerServiceNotifications } from '../../modules/customer-service/context/customer-service.context';
import { useEmailNotifications } from '../../modules/email-manager/context/email-notification.context';

/* Assets */
import EviantoSymbol from '../../assets/evianto-brand/evianto-symbol.svg';

const MOBILE_BREAKPOINT = 768;

const styles = {
  // Desktop sidebar
  sidebarMenu: css`
    display: flex;
    flex-direction: column;
    background-color: var(--primary-800);
    padding: 2rem 0rem;
    height: 100vh;
    position: fixed;
    z-index: 1000;
    box-shadow: 4px 0 10px rgba(0, 0, 0, 0.1);
    overflow: hidden;

    @media (max-width: ${MOBILE_BREAKPOINT}px) {
      display: none;
    }
  `,

  sidebarLogo: css`
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.5rem;
    padding: 1rem;
    height: 15rem;
    min-width: 80px;
  `,

  sidebarLogomark: css`
    width: clamp(0px, 100%, 4rem);
    filter: brightness(0) invert(1);
    transition: transform 0.3s ease;
    &:hover { transform: scale(1.05); }
  `,

  sidebarBrandName: css`
    color: white;
    font-family: 'Minerva Modern', 'Montserrat', sans-serif;
    font-size: 1.4rem;
    font-weight: 400;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    line-height: 1;
    margin-top: 0.25rem;
  `,

  sidebarItems: css`
    padding-top: 1rem;
    height: 100%;
    list-style: none;
    display: flex;
    flex-direction: column;
    min-width: 80px;
    overflow: hidden;
  `,

  sidebarItem: css`
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 1rem;
    margin: 0.25rem 0.75rem;
    font-size: 1rem;
    color: var(--neutral-100);
    transition: all 0.2s ease;
    border-radius: 1rem;
    white-space: nowrap;
    overflow: hidden;
    cursor: pointer;
    position: relative;
    svg { width: 1.5rem; height: 1.5rem; flex-shrink: 0; transition: transform 0.2s ease; }
    p { text-wrap: nowrap; font-weight: 500; white-space: nowrap; overflow: hidden; }
    &:hover { background-color: var(--primary-400); color: white; svg { transform: scale(1.1); } }
  `,

  sidebarItemActive: css`
    background-color: var(--primary-600);
    color: white;
  `,

  sidebarItemText: css`
    text-wrap: nowrap;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
  `,

  desktopExpandedItem: css`
    padding: 0.875rem 1rem 0.875rem 2.25rem;
    margin: 0.15rem 0.75rem;
  `,

  logoutItem: css`
    margin-top: auto;
    color: var(--neutral-200);
    &:hover { background-color: #dc3545; color: white; }
  `,

  categoryGroup: css`
    display: flex;
    flex-direction: column;
  `,

  categoryHeader: css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.75rem;
    padding: 0.75rem 1rem;
    margin: 0.5rem 0.75rem 0.25rem;
    color: var(--neutral-300);
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    white-space: nowrap;
    overflow: hidden;
    cursor: pointer;
    border-radius: 1rem;
    transition: all 0.2s ease;
    user-select: none;
    position: relative;
    &:hover { background-color: var(--primary-700); color: white; }
    svg { width: 1.25rem; height: 1.25rem; flex-shrink: 0; }
  `,

  categoryHeaderInner: css`
    display: flex;
    align-items: center;
    gap: 0.75rem;
  `,

  categoryItem: css`
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.875rem 1rem 0.875rem 2.25rem;
    margin: 0.15rem 0.75rem;
    font-size: 1rem;
    color: var(--neutral-100);
    transition: all 0.2s ease;
    border-radius: 1rem;
    white-space: nowrap;
    overflow: hidden;
    cursor: pointer;
    position: relative;
    svg { width: 1.35rem; height: 1.35rem; flex-shrink: 0; }
    &:hover { background-color: var(--primary-400); color: white; }
  `,

  accordionIcon: css`
    width: 1rem;
    height: 1rem;
    flex-shrink: 0;
    transition: transform 0.2s ease;
  `,

  accordionIconOpen: css`
    transform: rotate(180deg);
  `,

  categoryItems: css`
    display: flex;
    flex-direction: column;
    overflow: hidden;
  `,

  categoryDivider: css`
    height: 1px;
    background: rgba(255,255,255,0.08);
    margin: 0.5rem 1rem;
    flex-shrink: 0;
  `,

  badge: css`
    position: absolute;
    top: 0.5rem;
    right: 0.5rem;
    min-width: 20px;
    height: 20px;
    border-radius: 10px;
    background: #ef4444;
    color: white;
    font-size: 0.7rem;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 5px;
    line-height: 1;
  `,

  // Mobile top bar
  mobileBar: css`
    display: none;

    @media (max-width: ${MOBILE_BREAKPOINT}px) {
      display: flex;
      align-items: center;
      justify-content: space-between;
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 56px;
      background: var(--primary-800);
      z-index: 1000;
      padding: 0 1rem;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
    }
  `,

  mobileLogo: css`
    height: 28px;
    filter: brightness(0) invert(1);
  `,

  hamburgerBtn: css`
    background: none;
    border: none;
    color: white;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0.5rem;
    border-radius: 0.5rem;
    &:hover { background: rgba(255,255,255,0.1); }
  `,

  mobileTitle: css`
    color: white;
    font-size: 0.9rem;
    font-weight: 600;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    flex: 1;
    text-align: center;
  `,

  mobileBadge: css`
    background: #ef4444;
    color: white;
    font-size: 0.65rem;
    font-weight: 700;
    min-width: 18px;
    height: 18px;
    border-radius: 9px;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 0 4px;
    margin-left: 0.25rem;
    flex-shrink: 0;
  `,

  // Mobile drawer overlay
  overlay: css`
    display: none;

    @media (max-width: ${MOBILE_BREAKPOINT}px) {
      display: block;
      position: fixed;
      inset: 0;
      background: rgba(0,0,0,0.5);
      z-index: 1001;
    }
  `,

  // Mobile drawer
  mobileDrawer: css`
    display: none;

    @media (max-width: ${MOBILE_BREAKPOINT}px) {
      display: flex;
      flex-direction: column;
      position: fixed;
      top: 0;
      left: 0;
      bottom: 0;
      width: 100vw;
      max-width: 100vw;
      background: var(--primary-800);
      z-index: 1002;
      overflow-y: auto;
      padding: 1rem 0;
    }
  `,

  drawerHeader: css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 1rem 1rem 1rem;
    border-bottom: 1px solid rgba(255,255,255,0.1);
    margin-bottom: 0.5rem;
  `,

  drawerLogo: css`
    height: 24px;
    filter: brightness(0) invert(1);
  `,

  mobileItem: css`
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0.875rem 1.25rem 0.875rem 2rem;
    font-size: 0.95rem;
    color: var(--neutral-100);
    cursor: pointer;
    transition: background 0.15s ease;
    position: relative;
    svg { width: 1.35rem; height: 1.35rem; flex-shrink: 0; }
    &:hover { background: var(--primary-400); }
  `,

  mobileLogout: css`
    margin-top: auto;
    color: #fca5a5;
    &:hover { background: #dc3545 !important; color: white !important; }
  `,
};

const SidebarMenu: FunctionComponent = () => {
  const [desktopOpen, setDesktopOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});
  const [currentTitle, setCurrentTitle] = useState('Evianto');
  const navigate = useNavigate();
  const location = useLocation();
  const { mutateAsync: logout } = useLogout();
  const { pendingCount } = useCustomerServiceNotifications();
  const { unreadCount } = useEmailNotifications();

  const toggleCategory = (title: string) => {
    setExpandedCategories(prev => ({ ...prev, [title]: !prev[title] }));
  };

  const logoutItem = {
    option: "Sair",
    icon: <MdLogout />,
    path: "/exit",
    onClick: async () => { await logout(); navigate("/login"); },
  };

  const categories = [
    {
      title: "Gestão de Conteúdo",
      icon: <MdTheaters />,
      items: [
        { option: "Eventos", icon: <MdTheaters />, path: "/", onClick: () => navigate("/") },
        { option: "Locais", icon: <MdLocationOn />, path: "/locations", onClick: () => navigate("/locations") },
        { option: "Artistas", icon: <FaMicrophone />, path: "/performers", onClick: () => navigate("/performers") },
      ],
    },
    {
      title: "Operacional",
      icon: <MdTask />,
      items: [
        { option: "Pedidos", icon: <MdShoppingCart />, path: "/orders", onClick: () => navigate("/orders") },
        { option: "Tarefas", icon: <MdTask />, path: "/tasks", onClick: () => navigate("/tasks") },
        {
          option: "Atendimento",
          icon: <MdSupportAgent />,
          path: "/customer-service",
          onClick: () => navigate("/customer-service"),
          badge: pendingCount > 0 ? pendingCount : undefined,
        },
        { option: "Clientes", icon: <MdPerson />, path: "/users", onClick: () => navigate("/users") },
      ],
    },
    {
      title: "Comunicação",
      icon: <MdMail />,
      items: [
        {
          option: "Contato de Clientes",
          icon: <MdInbox />,
          path: "/ajuda-inbox",
          onClick: () => navigate("/ajuda-inbox"),
          badge: unreadCount > 0 ? unreadCount : undefined,
        },
        {
          option: "Email",
          icon: <MdMail />,
          path: "/email",
          onClick: () => navigate("/email"),
          badge: unreadCount > 0 ? unreadCount : undefined,
        },
      ],
    },
    {
      title: "Administrativo",
      icon: <MdAccountCircle />,
      items: [
        { option: "Meu Perfil", icon: <MdAccountCircle />, path: "/profile", onClick: () => navigate("/profile") },
        { option: "Usuários Backoffice", icon: <MdSupervisorAccount />, path: "/backoffice-users", onClick: () => navigate("/backoffice-users") },
        { option: "Admin Email", icon: <MdMail />, path: "/admin/email", onClick: () => navigate("/admin/email") },
        { option: "Status", icon: <MdMonitor />, path: "/platform-status", onClick: () => navigate("/platform-status") },
        { option: "Financeiro", icon: <MdAccountBalance />, path: "/financeiro", onClick: () => navigate("/financeiro") },
      ],
    },
  ];

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Close all accordion categories when sidebar collapses
  useEffect(() => {
    if (!desktopOpen) {
      setExpandedCategories({});
    }
  }, [desktopOpen]);

  // Open the category of the current page when sidebar expands (desktop)
  useEffect(() => {
    if (!desktopOpen) return;
    for (const cat of categories) {
      const isInCategory = cat.items.some((item: any) => {
        if (item.path === '/') return location.pathname === '/';
        return location.pathname.startsWith(item.path) && item.path !== '/';
      });
      if (isInCategory) {
        setExpandedCategories((prev) => ({ ...prev, [cat.title]: true }));
        return;
      }
    }
    setExpandedCategories({});
  }, [desktopOpen, location.pathname]);

  // Same for mobile drawer
  useEffect(() => {
    if (!mobileOpen) return;
    for (const cat of categories) {
      const isInCategory = cat.items.some((item: any) => {
        if (item.path === '/') return location.pathname === '/';
        return location.pathname.startsWith(item.path) && item.path !== '/';
      });
      if (isInCategory) {
        setExpandedCategories((prev) => ({ ...prev, [cat.title]: true }));
        return;
      }
    }
    setExpandedCategories({});
  }, [mobileOpen, location.pathname]);

  // Update title based on current route
  useEffect(() => {
    const allItems = categories.flatMap(c => c.items);
    const item = allItems.find(i => {
      if (i.path === '/') return location.pathname === '/';
      return location.pathname.startsWith(i.path) && i.path !== '/';
    });
    setCurrentTitle(item?.option || 'Evianto');
  }, [location.pathname]);

  const isItemActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path) && path !== '/';
  };

  const getCategoryBadge = (items: typeof categories[0]['items']) =>
    items.reduce((sum, item) => sum + (item.badge || 0), 0);

  const renderCategoryItems = (
    items: typeof categories[0]['items'],
    itemClassName: string,
    showText: boolean
  ) => (
    <div className={styles.categoryItems}>
      {items.map(item => (
        <div
          key={item.path}
          className={`${itemClassName} ${isItemActive(item.path) ? styles.sidebarItemActive : ''}`}
          onClick={item.onClick}
        >
          {item.icon}
          {'badge' in item && item.badge && (
            <span className={styles.badge}>{item.badge}</span>
          )}
          {showText && (
            <AnimatePresence>
              <motion.span
                className={styles.sidebarItemText}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.15 }}
              >
                {item.option}
              </motion.span>
            </AnimatePresence>
          )}
        </div>
      ))}
    </div>
  );

  const renderSidebarContent = (isExpanded: boolean, isMobile: boolean = false) => (
    <>
      {categories.map((category, catIndex) => {
        const isOpen = !!expandedCategories[category.title];
        const categoryBadge = getCategoryBadge(category.items);

        return (
          <div
            key={category.title}
            className={styles.categoryGroup}
          >
            <div
              className={styles.categoryHeader}
              onClick={() => toggleCategory(category.title)}
              title={!isExpanded && !isMobile ? category.title : undefined}
            >
              <div className={styles.categoryHeaderInner}>
                {category.icon}
                <AnimatePresence>
                  {(isExpanded || isMobile) && (
                    <motion.span
                      className={styles.sidebarItemText}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.15 }}
                    >
                      {category.title}
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>
              <AnimatePresence>
                {(isExpanded || isMobile) && (
                  <motion.span
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.15 }}
                    style={{ display: 'flex' }}
                  >
                    <MdExpandMore className={`${styles.accordionIcon} ${isOpen ? styles.accordionIconOpen : ''}`} />
                  </motion.span>
                )}
              </AnimatePresence>
              {!isExpanded && !isMobile && categoryBadge > 0 && (
                <span className={styles.badge}>{categoryBadge}</span>
              )}
            </div>
            <AnimatePresence>
              {(isExpanded || isMobile) && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  style={{ overflow: 'hidden' }}
                >
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        style={{ overflow: 'hidden' }}
                      >
                        {renderCategoryItems(category.items, styles.categoryItem, true)}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
            {catIndex < categories.length - 1 && <div className={styles.categoryDivider} />}
          </div>
        );
      })}
      <div
        className={`${
          isMobile ? styles.mobileItem : styles.sidebarItem
        } ${isMobile ? styles.mobileLogout : styles.logoutItem}`}
        onClick={logoutItem.onClick}
        title={!isExpanded && !isMobile ? logoutItem.option : undefined}
      >
        {logoutItem.icon}
        <AnimatePresence>
          {(isExpanded || isMobile) && (
            <motion.span
              className={styles.sidebarItemText}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.15 }}
            >
              {logoutItem.option}
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </>
  );

  const renderDesktop = (isExpanded: boolean) => renderSidebarContent(isExpanded, false);

  const renderMobile = () => renderSidebarContent(true, true);

  return (
    <>
      {/* Mobile Top Bar */}
      <div className={styles.mobileBar}>
        <button className={styles.hamburgerBtn} onClick={() => setMobileOpen(true)}>
          <MdMenu size={24} />
        </button>
        <span className={styles.mobileTitle}>
          {currentTitle}
          {pendingCount > 0 && <span className={styles.mobileBadge}>{pendingCount}</span>}
        </span>
        <img className={styles.mobileLogo} src={EviantoSymbol} alt="Evianto" />
      </div>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className={styles.overlay}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              className={styles.mobileDrawer}
              initial={{ x: '-100vw' }}
              animate={{ x: 0 }}
              exit={{ x: '-100vw' }}
              transition={{ type: 'spring', damping: 26, stiffness: 300 }}
            >
              <div className={styles.drawerHeader}>
                <img className={styles.drawerLogo} src={EviantoSymbol} alt="Evianto" style={{ filter: 'brightness(0) invert(1)', height: '24px' }} />
                <button className={styles.hamburgerBtn} onClick={() => setMobileOpen(false)}>
                  <MdClose size={22} />
                </button>
              </div>
              {renderMobile()}
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Desktop Sidebar */}
      <motion.nav
        className={styles.sidebarMenu}
        onMouseEnter={() => setDesktopOpen(true)}
        onMouseLeave={() => setDesktopOpen(false)}
        animate={{
          width: desktopOpen ? "300px" : "80px",
          transition: { duration: 0.3, type: "spring", damping: 20 },
        }}
      >
        <div className={styles.sidebarLogo}>
          <motion.img
            className={styles.sidebarLogomark}
            src={EviantoSymbol}
            alt="Evianto"
            animate={{ width: desktopOpen ? "56px" : "36px" }}
            transition={{ duration: 0.3, type: "spring", damping: 20 }}
            style={{ filter: 'brightness(0) invert(1)' }}
          />
          <AnimatePresence>
            {desktopOpen && (
              <motion.span
                className={styles.sidebarBrandName}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
              >
                Evianto
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <div className={styles.sidebarItems}>
          {renderDesktop(desktopOpen)}
        </div>
      </motion.nav>
    </>
  );
};

export default SidebarMenu;
