import React, { FC, useMemo } from 'react';

import { Flex as ChakraFlex, Img as ChakraImg, Text as ChakraText } from '@chakra-ui/react';
import { useQuery } from 'react-query';

import { BaseCard } from 'components/common';

import { formatTimestamp } from 'lib/utils';

import { Business, BusinessDocumentWithId, UserDetails, UserDetailsWithId, UserDocumentWithId } from 'types';

import { BTOBPanelAffiliationChart } from './BTOBPanelAffiliationChart';
import { BTOBPanelCompanies } from './BTOBPanelCompanies';
import { cloneDeep } from 'lodash';
import usaTestPrep from 'assets/images/usa-test-prep.png';
import { collection, getDocs, limit, query } from 'firebase/firestore';
import { db } from 'lib/firebase/firebaseInit';

export interface BusinessWithUsers extends Omit<BusinessDocumentWithId, 'timestamp'> {
  timestamp: string;
  users: UserDocumentWithId[];
}

export const OwnerBTOBPanel: FC = () => {

  const usersQuery = useQuery(['query:users'], async () => {
    const usersSnap = query(
      collection(db, 'users')
        .withConverter<UserDocumentWithId>({
          fromFirestore: (doc) => {
            return {
              id: doc.id,
              ...(doc.data() as UserDetails)
            };
          },
          toFirestore: (doc: UserDetailsWithId) => doc
        }),
      limit(100)
    )

    const userDocs = await getDocs(usersSnap)
    const users = userDocs.docs.map((d) => d.data());
    return users;
  });

  const businessesQuery = useQuery(['query:businesses'], async () => {
    const businessesSnap = query(
      collection(db, 'business')
        .withConverter<BusinessDocumentWithId>({
          fromFirestore: (doc) => {
            return {
              id: doc.id,
              ...(doc.data() as Business)
            };
          },
          toFirestore: (doc: Business) => doc
        }), limit(100)
    )

    const businessDocs = await getDocs(businessesSnap)
    const businesses: BusinessWithUsers[] = businessDocs.docs.map((d) => ({
      ...d.data(),
      timestamp: formatTimestamp(d.data().timestamp),
      users: usersQuery?.data ? usersQuery.data.filter(({ businessId }) => businessId === d.data().id) : []
    }));

    return businesses.sort((a, b) => (a.timestamp > b.timestamp ? -1 : 1));
  });

  const getNewestBusinesses = useMemo(() => {
    const clonedBusinesses = cloneDeep(businessesQuery.data);

    return clonedBusinesses?.splice(0, 3);
  }, [businessesQuery.data]);

  return (
    <ChakraFlex flexDirection="column">
      {/* Below lg the two cards stack (phones included; before, phones had no value and fell back to a row). */}
      <ChakraFlex marginBottom="lg" flexDirection={{ base: 'column', lg: 'row' }}>
        <BaseCard
          flex="1"
          minW={{ base: 0, lg: 'auto' }}
          title="Newest companies!"
          marginRight={{ base: 'none', lg: 'md' }}
          marginBottom={{ base: 'md', lg: 'none' }}
        >
          {getNewestBusinesses?.map((business, idx) => (
            <ChakraFlex
              width="100%"
              alignItems="center"
              key={idx}
              _notLast={{
                marginBottom: 'md'
              }}
            >
              {/* Phones: smaller logo (same image, scaled to fit) so the name keeps room; from sm unchanged. */}
              <ChakraFlex
                width={{ base: '120px', sm: '186px' }}
                height={{ base: '64px', sm: '100px' }}
                flexShrink={0}
                marginRight="md"
                borderRadius="sm"
                boxShadow="lg"
                overflow="hidden"
              >
                <ChakraImg width="100%" objectFit={{ base: 'contain', sm: 'none' }} src={usaTestPrep} />
              </ChakraFlex>
              <ChakraText fontWeight="bold" minW={0} wordBreak="break-word">
                {business.name || '-'}
              </ChakraText>
            </ChakraFlex>
          ))}
        </BaseCard>
        <BTOBPanelAffiliationChart businesses={businessesQuery.data || []} />
      </ChakraFlex>
      <BTOBPanelCompanies businesses={businessesQuery.data || []} onCreateBusiness={() => businessesQuery.refetch()} />
    </ChakraFlex>
  );
};
