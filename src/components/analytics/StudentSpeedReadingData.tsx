import React, { FC } from 'react';

import { Box, Grid, Heading } from '@chakra-ui/react';

import { Icon } from 'components/common';

import { UserActivityStats } from 'types';
import StudentDataItem from './StudentDataItem';

interface Props {
  wordSpeedStats?: UserActivityStats['wordSpeed'];
}
export const StudentSpeedReadingData: FC<Props> = ({ wordSpeedStats = {} }) => {
  const { firstWordSpeed, lastWordSpeed, bestWordSpeed, averageWordSpeed, totalWordSpeedReports } = wordSpeedStats;

  return (
    <Grid
      w="100%"
      minW={0}
      alignItems="center"
      gap={{ base: 4, xl: 0 }}
      gridTemplateColumns={{ base: '1fr', xl: '1fr 4fr' }}
    >
      <Box
        textAlign={{ base: 'left', xl: 'center' }}
        minW={0}
        borderRightWidth={{ base: 0, xl: '1px' }}
        borderBottomWidth={{ base: '1px', xl: 0 }}
        borderColor="gray.300"
        pr={{ base: 0, xl: 6 }}
        pb={{ base: 3, xl: 0 }}
        mr={{ base: 0, xl: 2 }}
      >
        <Box display="flex" justifyContent="center" w="100%">
          <Icon name="speed-read" fontSize={{ base: '3xl', xl: '4xl' }} color="blue.500" />
        </Box>
        <Heading
          as="p"
          fontSize={{ base: 'sm', md: 'md', xl: 'lg' }}
          fontWeight="500"
          mt={2}
          whiteSpace="normal"
          textAlign={{ base: 'left', xl: 'center' }}
        >
          Reading Speed Data
        </Heading>
      </Box>
      <Box
        display="flex"
        flexDirection={{ base: 'column', xl: 'row' }}
        flexWrap={{ base: 'nowrap', xl: 'wrap' }}
        alignItems={{ base: 'stretch', xl: 'center' }}
        justifyContent="flex-start"
        minW={0}
        w="100%"
        gap={{ base: 2, xl: 0 }}
      >
        <StudentDataItem title="Best" value={bestWordSpeed} />
        <StudentDataItem title="Current" value={lastWordSpeed} />
        <StudentDataItem title="First" value={firstWordSpeed} />
        <StudentDataItem title="Average" value={averageWordSpeed} />
        <StudentDataItem title="Total" value={totalWordSpeedReports} />
      </Box>
    </Grid>
  );
};
