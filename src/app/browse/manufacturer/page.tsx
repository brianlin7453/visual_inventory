'use client';

import { useEffect, useState, useMemo } from 'react';
import {
  Box,
  Card,
  CardBody,
  CardHeader,
  Flex,
  Heading,
  Icon,
  Input,
  InputGroup,
  InputLeftElement,
  SimpleGrid,
  Spinner,
  Text,
  useColorModeValue,
  Badge,
  VStack,
} from '@chakra-ui/react';
import { FiUser, FiSearch, FiPackage } from 'react-icons/fi';
import ItemsTable from '../../components/ItemsTable';
import { useInventory } from '@/hooks/useInventory';
import type { InventoryItem } from '@/types/inventory';

export default function BrowseByManufacturerPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedManufacturer, setSelectedManufacturer] = useState<string | null>(null);
  const { deleteItem } = useInventory();

  const cardBg = useColorModeValue('white', 'gray.800');
  const inputBg = useColorModeValue('gray.50', 'gray.700');
  const emptyStateColor = useColorModeValue('gray.400', 'gray.500');
  const selectedBg = useColorModeValue('brand.50', 'brand.900');
  const hoverBg = useColorModeValue('gray.50', 'gray.700');

  useEffect(() => {
    async function fetchItems() {
      try {
        const res = await fetch('/api/items');
        const data = await res.json();
        setItems(data.data || []);
      } catch (error) {
        console.error('Failed to fetch items:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchItems();
  }, []);

  const manufacturers = useMemo(() => {
    const counts = items.reduce((acc, item) => {
      acc[item.manufacturer] = (acc[item.manufacturer] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [items]);

  const filteredManufacturers = useMemo(() => {
    if (!searchTerm) return manufacturers;
    return manufacturers.filter((m) =>
      m.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [manufacturers, searchTerm]);

  const filteredItems = useMemo(() => {
    if (!selectedManufacturer) return [];
    return items.filter((item) => item.manufacturer === selectedManufacturer);
  }, [items, selectedManufacturer]);

  const handleDelete = async (barcode: string) => {
    const success = await deleteItem(barcode);
    if (success) {
      setItems((prev) => prev.filter((item) => item.barcode !== barcode));
    }
  };

  if (isLoading) {
    return (
      <Flex justify="center" align="center" minH="400px">
        <Spinner size="lg" color="brand.500" />
      </Flex>
    );
  }

  return (
    <VStack spacing={6} align="stretch">
      {/* Header */}
      <Card bg={cardBg} shadow="sm" borderRadius="xl">
        <CardHeader>
          <Heading size="md" display="flex" alignItems="center" gap={2}>
            <Icon as={FiUser} color="brand.500" />
            Browse by Manufacturer
          </Heading>
        </CardHeader>
        <CardBody pt={0}>
          <InputGroup>
            <InputLeftElement pointerEvents="none">
              <Icon as={FiSearch} color="gray.400" />
            </InputLeftElement>
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search manufacturers..."
              bg={inputBg}
            />
          </InputGroup>
        </CardBody>
      </Card>

      {/* Main Content */}
      <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6}>
        {/* Manufacturers List */}
        <Card bg={cardBg} shadow="sm" borderRadius="xl" maxH="600px" overflow="auto">
          <CardHeader>
            <Heading size="sm">
              Manufacturers
              <Badge ml={2} colorScheme="brand">
                {filteredManufacturers.length}
              </Badge>
            </Heading>
          </CardHeader>
          <CardBody pt={0}>
            {filteredManufacturers.length === 0 ? (
              <Flex direction="column" align="center" py={8} color={emptyStateColor}>
                <Icon as={FiPackage} boxSize={8} mb={2} />
                <Text>No manufacturers found</Text>
              </Flex>
            ) : (
              <VStack spacing={1} align="stretch">
                {filteredManufacturers.map((manufacturer) => (
                  <Flex
                    key={manufacturer.name}
                    p={3}
                    borderRadius="lg"
                    cursor="pointer"
                    bg={selectedManufacturer === manufacturer.name ? selectedBg : 'transparent'}
                    _hover={{ bg: selectedManufacturer === manufacturer.name ? selectedBg : hoverBg }}
                    onClick={() => setSelectedManufacturer(manufacturer.name)}
                    justify="space-between"
                    align="center"
                  >
                    <Text fontWeight={selectedManufacturer === manufacturer.name ? '600' : '400'}>
                      {manufacturer.name}
                    </Text>
                    <Badge colorScheme="gray" variant="subtle">
                      {manufacturer.count} item{manufacturer.count !== 1 ? 's' : ''}
                    </Badge>
                  </Flex>
                ))}
              </VStack>
            )}
          </CardBody>
        </Card>

        {/* Items for Selected Manufacturer */}
        <Card bg={cardBg} shadow="sm" borderRadius="xl">
          <CardHeader>
            <Heading size="sm">
              {selectedManufacturer ? (
                <>
                  Items from {selectedManufacturer}
                  <Badge ml={2} colorScheme="brand">
                    {filteredItems.length}
                  </Badge>
                </>
              ) : (
                'Select a manufacturer'
              )}
            </Heading>
          </CardHeader>
          <CardBody pt={0}>
            {!selectedManufacturer ? (
              <Flex direction="column" align="center" py={8} color={emptyStateColor}>
                <Icon as={FiUser} boxSize={8} mb={2} />
                <Text>Select a manufacturer to view items</Text>
              </Flex>
            ) : filteredItems.length === 0 ? (
              <Flex direction="column" align="center" py={8} color={emptyStateColor}>
                <Icon as={FiPackage} boxSize={8} mb={2} />
                <Text>No items found</Text>
              </Flex>
            ) : (
              <ItemsTable
                items={filteredItems}
                onDelete={handleDelete}
                highlightColumn="manufacturer"
              />
            )}
          </CardBody>
        </Card>
      </SimpleGrid>
    </VStack>
  );
}
