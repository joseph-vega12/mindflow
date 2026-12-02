import React, { FC } from 'react';
import { Box, BoxProps, Divider, Heading } from '@chakra-ui/react';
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
  return (
    <Box mb={5} minW={0} w="100%">
      <Box
        display="flex"
        alignItems={{ base: 'flex-start', lg: 'center' }}
        flexDirection={{ base: 'column', lg: 'row' }}
        gap={{ base: 3, lg: 4 }}
        minW={0}
      >
        <Box display="flex" alignItems="center" minW={0} w={{ base: '100%', lg: 'auto' }} flexShrink={0}>
          {title === 'Speed Assessment' && !started && (
            <Icon name="circle_go_back" cursor="pointer" onClick={handleGoBack} color="gray.500" size="20px" mr={2} />
          )}
          {title === 'Diagnostic Test' && !started && (
            <Icon name="circle_go_back" cursor="pointer" onClick={handleGoBack} color="gray.500" size="20px" mr={2} />
          )}
          <Box {...rest} minW={0}>
            <Heading as="h2" px={0} fontSize={{ base: 'xl', md: '2xl' }} fontWeight="600" color="blue.500">
              {title}
            </Heading>
            {children}
          </Box>
        </Box>
        {title === 'Practice Exercises' && !started && (
          <Box
            bg="teal.500"
            color="white"
            w={{ base: '100%', lg: '64%' }}
            p={{ base: 3, md: '10px' }}
            ms={{ base: 0, lg: '100px' }}
            mb={{ base: 0, lg: '20px' }}
            fontWeight="500"
            fontSize={{ base: 'sm', md: 'md' }}
            borderRadius="md"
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
            fontWeight="500"
            fontSize={{ base: 'sm', md: 'md' }}
            borderRadius="md"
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
            fontWeight="500"
            fontSize={{ base: 'sm', md: 'md' }}
            borderRadius="md"
          >
            To learn how to do the different exercises, watch the INSTRUCTIONAL videos under the Speed Reading tab in
            the Training section. For walk-throughs, watch DEMONSTRATION videos.
          </Box>
        )}
      </Box>
      <Divider borderColor="gray.400" mt={3} />
    </Box>
  );
};
