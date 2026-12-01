import React, { FC, useEffect, useMemo } from 'react';

import { Flex as ChakraFlex } from '@chakra-ui/react';
import { FiActivity, FiUsers } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

import {
  AppSidebar,
  Header,
  MOBILE_BOTTOM_NAV_HEIGHT,
  SidebarRouteItem
} from 'components/layout';

import { ELicenseType } from 'types';
import { PageLoading } from 'components/common';
import { useBusiness, useLicenses } from 'lib/customHooks';

export const BusinessLayout: FC = ({ children, ...props }) => {
  const navigate = useNavigate();

  const { licensesQuery } = useLicenses();
  const { businessId } = useBusiness();

  const sidebarRoutes: SidebarRouteItem[] = useMemo(() => {
    if (!licensesQuery.isSuccess) return [];

    const routes = [
      { path: ['/business', businessId].join('/'), icon: 'home', label: 'Dashboard' },
      { path: ['/business', businessId, 'activities'].join('/'), as: FiActivity, label: 'Activities' },
      { path: ['/business', businessId, 'students'].join('/'), as: FiUsers, label: 'Students' },
      { path: ['/business', businessId, 'profile'].join('/'), icon: 'user', label: 'Profile' }
    ] as SidebarRouteItem[];

    return routes;
  }, [licensesQuery, businessId]);

  useEffect(() => {
    if (licensesQuery.isSuccess) {
      const cantAccess = licensesQuery.data.some((license) => license.type === ELicenseType.BUSINESS_OWNER);

      if (!cantAccess) {
        toast.error("You don't have access to this page");
        navigate('/');
      }
    }
  }, [licensesQuery]);

  return (
    <ChakraFlex width="100%" maxW="100%" height="100vh" overflow="hidden">
      <AppSidebar routes={sidebarRoutes} />
      <ChakraFlex
        flex="1"
        minW={0}
        maxW="100%"
        height="100%"
        padding={{ base: 4, md: 6, lg: 'xl' }}
        paddingBottom={{ base: `calc(${MOBILE_BOTTOM_NAV_HEIGHT} + 1rem)`, md: `calc(${MOBILE_BOTTOM_NAV_HEIGHT} + 1.5rem)`, lg: 'xl' }}
        gridGap={{ base: 4, lg: 'xl' }}
        overflow="auto"
        flexDirection="column"
      >
        <Header />
        <PageLoading isLoading={!licensesQuery.isSuccess}>
          {licensesQuery.data && React.Children.map(children, (child: any) => React.cloneElement(child, { ...props }))}
        </PageLoading>
      </ChakraFlex>
    </ChakraFlex>
  );
};
