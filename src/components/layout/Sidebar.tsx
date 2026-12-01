import React, { FC, useMemo } from 'react';

import { Box, Divider as ChakraDivider, Flex as ChakraFlex, Text as ChakraText, Tooltip } from '@chakra-ui/react';
import { Link, useLocation } from 'react-router-dom';

import { IconName } from 'types';

import { Icon } from 'components/common';

import { toast } from 'react-toastify';
import { useAuthContext } from 'lib/firebase';
import { useLicenses } from 'lib/customHooks';

export interface SidebarRouteItem {
  path: string;
  as?: React.ReactNode;
  icon?: IconName;
  label: string;
}

export interface SidebarProps {
  isCollapsed: boolean;
  routes: SidebarRouteItem[];
  setCollapsed?: (...args: any[]) => any;
  /** Called after a nav item is chosen (e.g. collapse mobile expanded menu). */
  onNavigate?: () => void;
  /** Expand/collapse labels (mobile). Rendered above Home. */
  onToggle?: () => void;
}

export const Sidebar: FC<SidebarProps> = ({ routes, isCollapsed, onNavigate, onToggle }) => {
  const { user, signOut } = useAuthContext();
  const { isOwner, isBusinessOwner } = useLicenses();
  const finished = user.userDetails.activity.tutorial.finished;
  const access = finished || isOwner || isBusinessOwner;
  const { pathname } = useLocation();

  const RouteItem: FC<SidebarRouteItem> = (route) => {
    const isSelectedRoute = useMemo(() => {
      const homeRoutes = ['/', '/business']; // TODO: improve this
      if (!homeRoutes.includes(route.path)) {
        return pathname.match(route.path);
      }

      if (pathname === '/' && route.path === '/') {
        return true;
      }
      if (pathname === '/business' && route.path === '/business') {
        return true;
      }
    }, [route, pathname]);

    const handleToast = () => {
      if (!access) {
        toast.error('You do not have access until tests are complete.');
      }
    };

    const invertedBorderStyle = {
      right: '0',
      width: '30px',
      height: '30px',
      position: 'absolute',
      borderRadius: '50%',
      boxShadow: '-20px 9px 0 -3px white',
      content: `""`
    };

    const item = (
      <div
        onClick={() => {
          if (!route.path.includes('business')) {
            handleToast();
          }
          if (access || route.path.includes('business')) {
            onNavigate?.();
          }
        }}
      >
        <Box
          zIndex={3}
          as={Link}
          key={route.path}
          to={route.path}
          title={isCollapsed ? route.label : undefined}
          style={route.path.includes('business') ? {} : !access ? { pointerEvents: 'none' } : {}}
        >
          <ChakraFlex
            gridGap={isCollapsed ? 0 : 'md'}
            marginY="sm"
            paddingY="12px"
            textAlign="center"
            position="relative"
            borderBottomLeftRadius={isCollapsed ? 'md' : '2xl'}
            borderTopLeftRadius={isCollapsed ? 'md' : '2xl'}
            borderRadius={isCollapsed ? 'md' : undefined}
            paddingLeft={isCollapsed ? 0 : 'md'}
            paddingX={isCollapsed ? 0 : undefined}
            alignItems="center"
            marginLeft={isCollapsed ? '6px' : '12px'}
            marginRight={isCollapsed ? '6px' : 0}
            justifyContent={isCollapsed ? 'center' : 'flex-start'}
            backgroundColor={isSelectedRoute ? 'white' : 'transparent'}
            // @ts-ignore
            _before={
              !isCollapsed &&
              isSelectedRoute && {
                ...invertedBorderStyle,
                top: '-30px',
                transform: 'rotate(-105deg)'
              }
            }
            // @ts-ignore
            _after={
              !isCollapsed &&
              isSelectedRoute && {
                ...invertedBorderStyle,
                bottom: '-30px',
                transform: 'rotate(-205deg)'
              }
            }
          >
            <Icon
              size="md"
              name={route.icon}
              // @ts-ignore
              as={route.as}
              color={isSelectedRoute ? 'teal.300' : 'white'}
            />
            {!isCollapsed && (
              <ChakraText
                as="span"
                fontSize="sm"
                fontWeight="bolder"
                whiteSpace="nowrap"
                color={isSelectedRoute ? 'teal.300' : 'white'}
              >
                {route.label}
              </ChakraText>
            )}
          </ChakraFlex>
        </Box>
      </div>
    );

    if (isCollapsed) {
      return (
        <Tooltip label={route.label} placement="right" hasArrow openDelay={300}>
          {item}
        </Tooltip>
      );
    }

    return item;
  };

  return (
    <ChakraFlex
      height="100%"
      flexDirection="column"
      justifyContent="space-between"
      background="linear-gradient(10.85deg, #05314A 33.39%, #0C3950 37.66%, #1E4D62 44.12%, #3C6F80 51.97%, #659EA8 60.82%, #94D4D6 69.6%);"
      width={isCollapsed ? '56px' : '175px'}
      minWidth={isCollapsed ? '56px' : '175px'}
      maxWidth={isCollapsed ? '56px' : '240px'}
      transition="width 0.2s ease, min-width 0.2s ease"
      overflow="hidden"
    >
      <ChakraFlex flexDirection="column" paddingTop={3}>
        {onToggle && (
          <Tooltip
            label={isCollapsed ? 'Expand menu' : 'Collapse menu'}
            placement="right"
            hasArrow
            openDelay={300}
          >
            <ChakraFlex
              marginY="sm"
              paddingY="10px"
              alignItems="center"
              justifyContent="center"
              marginLeft={isCollapsed ? '6px' : '12px'}
              marginRight={isCollapsed ? '6px' : 0}
              cursor="pointer"
              borderRadius="md"
              _hover={{ bg: 'whiteAlpha.200' }}
              onClick={onToggle}
              aria-label={isCollapsed ? 'Expand menu' : 'Collapse menu'}
            >
              <Icon
                name={isCollapsed ? 'chevron-right' : 'chevron-left'}
                size="md"
                color="white"
              />
            </ChakraFlex>
          </Tooltip>
        )}
        {routes.map((r, indx) => {
          return <RouteItem key={indx} path={r.path} icon={r.icon || 'students'} label={r.label} as={r.as ?? null} />;
        })}
        <ChakraFlex paddingX={isCollapsed ? 2 : 'md'}>
          <ChakraDivider marginTop="md" borderColor="white" />
        </ChakraFlex>
        {(isOwner || isBusinessOwner) && <RouteItem path="/owner" icon="user" label="Owner" />}
        {isOwner && <RouteItem path="/reports" icon="bar-chart" label="Reports" />}
      </ChakraFlex>

      <ChakraFlex
        my={2}
        py={3}
        gridGap={isCollapsed ? 0 : 'md'}
        paddingLeft={isCollapsed ? 0 : 'md'}
        marginLeft={isCollapsed ? 0 : '12px'}
        justifyContent={isCollapsed ? 'center' : 'flex-start'}
        alignItems="center"
        cursor="pointer"
        title={isCollapsed ? 'Logout' : undefined}
        onClick={() => {
          signOut();
          onNavigate?.();
        }}
      >
        <Icon name="logout" color="white" size="md" />
        {!isCollapsed && (
          <ChakraText as="span" fontSize="sm" fontWeight="bolder" whiteSpace="nowrap" color="white">
            Logout
          </ChakraText>
        )}
      </ChakraFlex>
    </ChakraFlex>
  );
};
