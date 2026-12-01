import React, { FC, useEffect } from 'react';

import { Box, useBreakpointValue, useDisclosure } from '@chakra-ui/react';
import { useLocation } from 'react-router-dom';

import { Sidebar, SidebarProps, SidebarRouteItem } from './Sidebar';

/**
 * Mobile/tablet: icon rail stays in flow; expanded labels overlay content (no push).
 * Desktop (lg+): full persistent sidebar with labels.
 * Later (iOS store): replace mobile nav with a bottom navigation menu.
 */

const RAIL_WIDTH = '56px';
const FULL_WIDTH = '175px';

export const useResponsiveNav = () => {
  const { isOpen, onOpen, onClose, onToggle } = useDisclosure();
  const { pathname } = useLocation();

  useEffect(() => {
    onClose();
  }, [pathname, onClose]);

  return { isOpen, onOpen, onClose, onToggle };
};

interface AppSidebarProps {
  routes: SidebarRouteItem[];
  isOpen: boolean;
  onClose: () => void;
  onToggle: () => void;
}

/** Icon rail on mobile; expands as overlay. Full sidebar on desktop. */
export const AppSidebar: FC<AppSidebarProps> = ({ routes, isOpen, onClose, onToggle }) => {
  const isDesktop = useBreakpointValue({ base: false, lg: true }, { ssr: false }) ?? true;
  const showExpanded = isDesktop || isOpen;

  return (
    <>
      {isOpen && !isDesktop && (
        <Box
          position="fixed"
          inset={0}
          bg="blackAlpha.500"
          zIndex={15}
          onClick={onClose}
          display={{ base: 'block', lg: 'none' }}
        />
      )}
      {/* Reserve only the rail width on mobile so expanding never pushes content */}
      <Box
        width={{ base: RAIL_WIDTH, lg: FULL_WIDTH }}
        minWidth={{ base: RAIL_WIDTH, lg: FULL_WIDTH }}
        height="100%"
        flexShrink={0}
        position="relative"
        zIndex={isOpen && !isDesktop ? 20 : 1}
      >
        <Box
          position={{ base: 'absolute', lg: 'relative' }}
          left={0}
          top={0}
          bottom={0}
          height="100%"
          width={{ base: showExpanded ? FULL_WIDTH : RAIL_WIDTH, lg: FULL_WIDTH }}
          transition="width 0.2s ease"
          boxShadow={isOpen && !isDesktop ? 'lg' : undefined}
        >
          <Sidebar
            routes={routes}
            isCollapsed={!showExpanded}
            onToggle={isDesktop ? undefined : onToggle}
            onNavigate={() => {
              if (!isDesktop) onClose();
            }}
          />
        </Box>
      </Box>
    </>
  );
};

export type { SidebarProps, SidebarRouteItem };
