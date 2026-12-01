import React, { FC, useMemo } from 'react';

import { Box, Flex, Text, useBreakpointValue } from '@chakra-ui/react';
import { Link, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';

import { useAuthContext } from 'lib/firebase';
import { useLicenses } from 'lib/customHooks';
import { Icon } from 'components/common';

import { Sidebar, SidebarRouteItem } from './Sidebar';

/**
 * Mobile/tablet: full-width bottom tab bar only.
 * Desktop (lg+): persistent left sidebar.
 */

const FULL_WIDTH = '175px';
export const MOBILE_BOTTOM_NAV_HEIGHT = '64px';

const NAV_BG = '#1E4D62';
const NAV_ACTIVE_BG = '#05314A';

interface AppSidebarProps {
  routes: SidebarRouteItem[];
}

const isRouteSelected = (pathname: string, path: string) => {
  const homeRoutes = ['/', '/business'];
  if (!homeRoutes.includes(path)) {
    return Boolean(pathname.match(path));
  }
  if (pathname === '/' && path === '/') return true;
  if (pathname === '/business' && path === '/business') return true;
  return false;
};

/** Full-width bottom tab bar: icon above label, darker active segment. */
export const MobileBottomNav: FC<{ routes: SidebarRouteItem[] }> = ({ routes }) => {
  const { pathname } = useLocation();
  const { user } = useAuthContext();
  const { isOwner, isBusinessOwner } = useLicenses();
  const finished = user.userDetails.activity.tutorial.finished;
  const access = finished || isOwner || isBusinessOwner;

  const items = useMemo(() => {
    const hiddenOnMobile = new Set(['/profile', '/faq']);
    const primary = routes.filter((route) => !hiddenOnMobile.has(route.path));
    const extra: SidebarRouteItem[] = [];
    if (isOwner || isBusinessOwner) extra.push({ path: '/owner', icon: 'user', label: 'Owner' });
    if (isOwner) extra.push({ path: '/reports', icon: 'bar-chart', label: 'Reports' });
    return [...primary, ...extra];
  }, [routes, isOwner, isBusinessOwner]);

  return (
    <Box
      as="nav"
      display={{ base: 'flex', lg: 'none' }}
      position="fixed"
      left={0}
      right={0}
      bottom={0}
      zIndex={30}
      flexDirection="column"
      bg={NAV_BG}
      pb="env(safe-area-inset-bottom, 0px)"
    >
      <Flex height={MOBILE_BOTTOM_NAV_HEIGHT} width="100%" alignItems="stretch">
        {items.map((route) => {
          const selected = isRouteSelected(pathname, route.path);
          const locked = !access && !route.path.includes('business');

          return (
            <Flex
              key={route.path}
              as={Link}
              to={locked ? '#' : route.path}
              onClick={(e) => {
                if (locked) {
                  e.preventDefault();
                  toast.error('You do not have access until tests are complete.');
                }
              }}
              flex="1"
              minW={0}
              height="100%"
              direction="column"
              alignItems="center"
              justifyContent="center"
              gap="6px"
              px={1}
              title={route.label}
              aria-label={route.label}
              opacity={locked ? 0.45 : 1}
              bg={selected ? NAV_ACTIVE_BG : 'transparent'}
              color="white"
              _hover={{ textDecoration: 'none' }}
              transition="background 0.15s ease"
            >
              {/* @ts-ignore — some business routes pass react-icon via `as` */}
              <Icon name={route.icon} as={route.as} boxSize="24px" color="white" />
              <Text
                as="span"
                fontSize="10px"
                fontWeight="500"
                lineHeight="1"
                letterSpacing="0.01em"
                textAlign="center"
                noOfLines={1}
                w="100%"
                color="white"
              >
                {route.label}
              </Text>
            </Flex>
          );
        })}
      </Flex>
    </Box>
  );
};

/** Desktop left sidebar, or mobile bottom tab bar. */
export const AppSidebar: FC<AppSidebarProps> = ({ routes }) => {
  const isDesktop = useBreakpointValue({ base: false, lg: true }, { ssr: false }) ?? true;

  if (!isDesktop) {
    return <MobileBottomNav routes={routes} />;
  }

  return (
    <Box
      width={FULL_WIDTH}
      minWidth={FULL_WIDTH}
      height="100%"
      flexShrink={0}
      display={{ base: 'none', lg: 'block' }}
    >
      <Sidebar routes={routes} />
    </Box>
  );
};
