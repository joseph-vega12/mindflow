import React, { FC, useEffect } from 'react';

import {
  Flex as ChakraFlex,
  Heading as ChakraHeading,
  Tab as ChakraTab,
  TabList as ChakraTabList,
  Tabs as ChakraTabs,
  Text as ChakraText
} from '@chakra-ui/react';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';

import { FiltersFormProvider } from 'components/Pages/Owner/FiltersFormProvider';
import { OwnerContextProvider } from 'components/Pages/Owner';
import { ownerReportsRoutes } from 'pages/ownerReports/routes';
import {
  AppSidebar,
  Header,
  MOBILE_BOTTOM_NAV_HEIGHT,
  SidebarRouteItem
} from 'components/layout';
import { useLicenses } from 'lib/customHooks';

export const ReportsLayout: FC = ({ children, ...props }) => {
  const { isOwner } = useLicenses();

  const navigate = useNavigate();

  const routes: SidebarRouteItem[] = [{ path: '/', icon: 'home', label: 'Dashboard' }];

  useEffect(() => {
    if (!isOwner) {
      toast.error('You are not authorized to access this page.');
      navigate('/');
    }
  }, [isOwner]);

  return (
    <ChakraFlex width="100%" maxW="100%" height="100vh" overflow="hidden">
      <AppSidebar routes={routes} />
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
        <ChakraFlex w="100%" minW={0} maxW="100%" flexDir="column">
            <ChakraTabs width="100%" variant="unstyled" my="md">
              <ChakraFlex flexDirection={{ base: 'column', lg: 'row' }} justifyContent="space-between" gap={4}>
                <ChakraFlex marginRight={{ lg: 'lg' }} marginBottom={{ base: 'md', lg: 0 }} flex="1" alignItems="center">
                  <ChakraHeading
                    marginRight="md"
                    fontSize={{ base: '2xl', md: '3xl' }}
                    fontWeight="bold"
                    color="blue.500"
                    whiteSpace="nowrap"
                  >
                    Bara's Dashboard
                  </ChakraHeading>
                </ChakraFlex>
                {/* Phones: the 4 tabs don't fit in one row and the last ones were hidden behind a sideways
                    scroll, so they sit in a 2x2 grid there; from md up it's the original row. */}
                <ChakraTabList
                  isTruncated
                  flex="2.5"
                  display={{ base: 'grid', md: 'flex' }}
                  gridTemplateColumns="repeat(2, minmax(0, 1fr))"
                  minHeight={{ base: 0, md: '68px' }}
                  overflowX="auto"
                  overflowY="hidden"
                  boxShadow="lg"
                  borderRadius="sm"
                  justifyContent="space-between"
                >
                  {ownerReportsRoutes.map(({ path, label }) => {
                    // Means it is a dynamic route
                    if (path.includes(':')) return null;

                    return (
                      <ChakraTab
                        isTruncated
                        width="100%"
                        minW={{ base: 0, md: 'fit-content' }}
                        minH={{ base: '48px', md: 'auto' }}
                        fontWeight="bold"
                        key={path}
                        _selected={{
                          color: 'blue.500',
                          background: 'rgba(5, 49, 74, 0.1)'
                        }}
                        onClick={() => navigate(path)}
                      >
                        <ChakraText isTruncated>{label}</ChakraText>
                      </ChakraTab>
                    );
                  })}
                </ChakraTabList>
              </ChakraFlex>
            </ChakraTabs>
            <FiltersFormProvider>
              <OwnerContextProvider>
                {React.Children.map(children, (child: any) => React.cloneElement(child, { ...props }))}
              </OwnerContextProvider>
            </FiltersFormProvider>
        </ChakraFlex>
      </ChakraFlex>
    </ChakraFlex>
  );
};
