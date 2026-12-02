import React, { FC } from 'react';
import { Box, BoxProps, Divider, Flex, Heading } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';

import { Icon } from 'components/common';

interface Props extends BoxProps {
  title: string;
  showGoBack?: boolean;
  redirectRoute?: string;
  started?: boolean;
}

export const BasePageTitle: FC<Props> = ({ children, title, redirectRoute, showGoBack, started, ...rest }) => {
  const navigate = useNavigate();

  const handleGoBack = () => {
    if (redirectRoute) {
      return navigate(redirectRoute);
    }

    navigate(-1);
  };

  // Legacy titles always showed a back control; showGoBack is mobile-only for other pages.
  // Combine so we never render two icons on mobile when both apply (e.g. Diagnostic Test result).
  const showLegacyBack =
    (title === 'Speed Assessment' || title === 'Diagnostic Test') && !started;
  const showBack = !!showGoBack || showLegacyBack;

  return (
    <Box mb={{ base: 3, md: 5 }} w="100%" minW={0}>
      <Box
        display="flex"
        alignItems={{ base: 'flex-start', lg: 'center' }}
        flexWrap={{ base: 'wrap', lg: 'nowrap' }}
        w="100%"
        minW={0}
        gap={{ base: 2, lg: 0 }}
      >
        <Box {...rest} minW={0} maxW="100%" w="100%" flex="1 1 auto">
          <Flex alignItems="center" justifyContent="space-between" gap={2} minW={0} w="100%">
            <Flex alignItems="center" minW={0} flex="1 1 auto" overflow="hidden">
              {showBack && (
                <Box
                  display={showLegacyBack ? 'inline-flex' : { base: 'inline-flex', lg: 'none' }}
                  mr={2}
                  flexShrink={0}
                  alignItems="center"
                >
                  <Icon
                    name="circle_go_back"
                    cursor="pointer"
                    onClick={handleGoBack}
                    color="gray.500"
                    size="20px"
                  />
                </Box>
              )}
              <Heading
                as="h2"
                px={0}
                fontSize={{ base: 'xl', sm: '2xl', md: '2xl' }}
                fontWeight="600"
                color="blue.500"
                lineHeight="short"
                wordBreak="break-word"
                minW={0}
              >
                {title}
              </Heading>
            </Flex>
            {children && (
              <Box flexShrink={0} ml={2}>
                {children}
              </Box>
            )}
          </Flex>
        </Box>

        {title === 'Practice Exercises' && !started && (
          <Box
            bg="teal.500"
            color="white"
            w={{ base: '100%', lg: '64%' }}
            p={{ base: 3, md: '10px' }}
            ms={{ base: 0, lg: '100px' }}
            mb={{ base: 0, lg: '20px' }}
            mt={{ base: 3, lg: 0 }}
            fontWeight="500"
            fontSize={{ base: 'sm', md: 'md' }}
          >
            To learn how to do the different exercises, watch the INSTRUCTIONAL videos under the Speed Reading tab in
            the Training section. For walk-throughs, watch DEMONSTRATION videos.
          </Box>
        )}
        {title === 'Training Videos' && !started && (
          <Box
            bg="teal.500"
            color="white"
            w={{ base: '100%', lg: '64%' }}
            p={{ base: 3, md: '5px' }}
            ms={{ base: 0, lg: '200px' }}
            mb={{ base: 0, lg: '20px' }}
            mt={{ base: 3, lg: 0 }}
            fontWeight="500"
            fontSize={{ base: 'sm', md: 'md' }}
          >
            Both video types are important to improve your reading performance, making it more efficient and effective.
            Watch the training videos to learn the reading skills and the mindset videos to perform and feel better.
          </Box>
        )}

        {title === 'Library' && !started && (
          <Box
            bg="teal.500"
            color="white"
            w={{ base: '100%', lg: '63%' }}
            p={{ base: 3, md: '10px' }}
            mb={{ base: 0, lg: '10px' }}
            mt={{ base: 3, lg: 0 }}
            fontWeight="500"
            fontSize={{ base: 'sm', md: 'md' }}
          >
            To learn how to do the different exercises, watch the INSTRUCTIONAL videos under the Speed Reading tab in
            the Training section. For walk-throughs, watch DEMONSTRATION videos.
          </Box>
        )}
      </Box>
      <Divider borderColor="gray.400" />
    </Box>
  );
};
