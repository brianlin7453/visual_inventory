'use client';

import {
  Badge,
  HStack,
  Icon,
  IconButton,
  Table,
  TableContainer,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tooltip,
  Tr,
  VStack,
  useColorModeValue,
} from '@chakra-ui/react';
import { FiTrash2 } from 'react-icons/fi';
import type { InventoryItem } from '@/types/inventory';

interface ItemsTableProps {
  items: InventoryItem[];
  onDelete?: (barcode: string) => void;
  highlightColumn?: keyof InventoryItem;
}

function getBadgeColor(type: string) {
  switch (type.toLowerCase()) {
    case 'wine':
      return 'purple';
    case 'liquor':
      return 'orange';
    default:
      return 'gray';
  }
}

export default function ItemsTable({ items, onDelete, highlightColumn }: ItemsTableProps) {
  const highlightBg = useColorModeValue('brand.50', 'brand.900');

  return (
    <TableContainer>
      <Table variant="simple">
        <Thead>
          <Tr>
            <Th bg={highlightColumn === 'manufacturer' ? highlightBg : undefined}>
              Manufacturer
            </Th>
            <Th bg={highlightColumn === 'type' ? highlightBg : undefined}>
              Type
            </Th>
            <Th bg={highlightColumn === 'volume' ? highlightBg : undefined}>
              Volume
            </Th>
            <Th bg={highlightColumn === 'location' ? highlightBg : undefined}>
              Location
            </Th>
            <Th isNumeric bg={highlightColumn === 'price' ? highlightBg : undefined}>
              Price
            </Th>
            {onDelete && <Th w="80px">Actions</Th>}
          </Tr>
        </Thead>
        <Tbody>
          {items.map((item) => (
            <Tr key={item.barcode}>
              <Td bg={highlightColumn === 'manufacturer' ? highlightBg : undefined}>
                <VStack align="start" spacing={0}>
                  <Text fontWeight="500">{item.manufacturer}</Text>
                  <Text fontSize="xs" color="gray.500">
                    {item.barcode}
                  </Text>
                </VStack>
              </Td>
              <Td bg={highlightColumn === 'type' ? highlightBg : undefined}>
                <Badge colorScheme={getBadgeColor(item.type)}>{item.type}</Badge>
              </Td>
              <Td bg={highlightColumn === 'volume' ? highlightBg : undefined}>
                {item.volume}
              </Td>
              <Td bg={highlightColumn === 'location' ? highlightBg : undefined}>
                {item.location}
              </Td>
              <Td 
                isNumeric 
                fontWeight="600"
                bg={highlightColumn === 'price' ? highlightBg : undefined}
              >
                ${item.price}
              </Td>
              {onDelete && (
                <Td>
                  <Tooltip label="Delete item">
                    <IconButton
                      aria-label="Delete item"
                      icon={<FiTrash2 />}
                      size="sm"
                      variant="ghost"
                      colorScheme="red"
                      onClick={() => onDelete(item.barcode)}
                    />
                  </Tooltip>
                </Td>
              )}
            </Tr>
          ))}
        </Tbody>
      </Table>
    </TableContainer>
  );
}
