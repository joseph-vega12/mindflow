import React, { FC } from 'react';
import { Box, Heading } from '@chakra-ui/react';

interface Props {
  title?: string;
  value?: string | number;
  result?: string;
}

const StudentDataItem: FC<Props> = ({ title, value, result }) => {
  return (
    <Box textAlign="center" flex={{ base: 'none', xl: '1' }} w={{ base: '100%', xl: 'auto' }} minW={0} px={1}>
      <Heading as="p" fontSize={{ base: 'xs', md: 'md' }} fontWeight="500">
        {title}
      </Heading>
      <Heading as="p" fontSize={{ base: 'lg', md: '3xl' }} fontWeight="300" my={{ base: 1, md: 4 }} color="green.600">
        {value ?? '-'}
      </Heading>
      {result && (
        <Heading as="p" fontSize={{ base: 'xs', md: 'md' }} fontWeight="500" color="gray.500">
          {result}
        </Heading>
      )}
    </Box>
  );
};

export default StudentDataItem;
