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
  RangeSlider,
  RangeSliderTrack,
  RangeSliderFilledTrack,
  RangeSliderThumb,
  SimpleGrid,
  Spinner,
  Text,
  useColorModeValue,
  Badge,
  VStack,
  HStack,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
} from '@chakra-ui/react';
import { FiDollarSign, FiPackage, FiTrendingUp, FiTrendingDown } from 'react-icons/fi';
import ItemsTable from '../../components/ItemsTable';
import { useInventory } from '@/hooks/useInventory';
import type { InventoryItem } from '@/types/inventory';

export default function BrowseByPricePage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000]);
  const [selectedRange, setSelectedRange] = useState<[number, number] | null>(null);
  const { deleteItem } = useInventory();

  const cardBg = useColorModeValue('white', 'gray.800');
  const emptyStateColor = useColorModeValue('gray.400', 'gray.500');
  const sliderTrackBg = useColorModeValue('gray.200', 'gray.600');

  useEffect(() => {
    async function fetchItems() {
      try {
        const res = await fetch('/api/items');
        const data = await res.json();
        const fetchedItems = data.data || [];
        setItems(fetchedItems);

        // Set price range based on actual data
        if (fetchedItems.length > 0) {
          const prices = fetchedItems.map((item: InventoryItem) => parseFloat(item.price) || 0);
          const min = Math.floor(Math.min(...prices));
          const max = Math.ceil(Math.max(...prices));
          setPriceRange([min, max]);
          setSelectedRange([min, max]);
        }
      } catch (error) {
        console.error('Failed to fetch items:', error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchItems();
  }, []);

  const stats = useMemo(() => {
    if (items.length === 0) return { avg: 0, min: 0, max: 0, total: 0 };

    const prices = items.map((item) => parseFloat(item.price) || 0);
    const total = prices.reduce((sum, p) => sum + p, 0);

    return {
      avg: total / prices.length,
      min: Math.min(...prices),
      max: Math.max(...prices),
      total,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    if (!selectedRange) return items;

    return items.filter((item) => {
      const price = parseFloat(item.price) || 0;
      return price >= selectedRange[0] && price <= selectedRange[1];
    }).sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
  }, [items, selectedRange]);

  const priceGroups = useMemo(() => {
    const ranges = [
      { label: 'Under $25', min: 0, max: 25 },
      { label: '$25 - $50', min: 25, max: 50 },
      { label: '$50 - $100', min: 50, max: 100 },
      { label: '$100 - $200', min: 100, max: 200 },
      { label: 'Over $200', min: 200, max: Infinity },
    ];

    return ranges.map((range) => ({
      ...range,
      count: items.filter((item) => {
        const price = parseFloat(item.price) || 0;
        return price >= range.min && price < range.max;
      }).length,
    }));
  }, [items]);

  const handleDelete = async (barcode: string) => {
    const success = await deleteItem(barcode);
    if (success) {
      setItems((prev) => prev.filter((item) => item.barcode !== barcode));
    }
  };

  const handleRangeSelect = (min: number, max: number) => {
    setSelectedRange([min, max === Infinity ? priceRange[1] : max]);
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
      {/* Header & Stats */}
      <Card bg={cardBg} shadow="sm" borderRadius="xl">
        <CardHeader>
          <Heading size="md" display="flex" alignItems="center" gap={2}>
            <Icon as={FiDollarSign} color="brand.500" />
            Browse by Price
          </Heading>
        </CardHeader>
        <CardBody pt={0}>
          <SimpleGrid columns={{ base: 2, md: 4 }} spacing={4} mb={6}>
            <Stat>
              <StatLabel color="gray.500">Average Price</StatLabel>
              <StatNumber color="brand.500">${stats.avg.toFixed(2)}</StatNumber>
            </Stat>
            <Stat>
              <StatLabel color="gray.500">Lowest</StatLabel>
              <StatNumber display="flex" alignItems="center" gap={1}>
                <Icon as={FiTrendingDown} color="green.500" />
                ${stats.min.toFixed(2)}
              </StatNumber>
            </Stat>
            <Stat>
              <StatLabel color="gray.500">Highest</StatLabel>
              <StatNumber display="flex" alignItems="center" gap={1}>
                <Icon as={FiTrendingUp} color="red.500" />
                ${stats.max.toFixed(2)}
              </StatNumber>
            </Stat>
            <Stat>
              <StatLabel color="gray.500">Total Value</StatLabel>
              <StatNumber>${stats.total.toFixed(2)}</StatNumber>
            </Stat>
          </SimpleGrid>

          {/* Price Range Slider */}
          {selectedRange && (
            <Box>
              <Flex justify="space-between" mb={2}>
                <Text fontSize="sm" fontWeight="600">Price Range</Text>
                <Text fontSize="sm" color="brand.500" fontWeight="600">
                  ${selectedRange[0].toFixed(0)} - ${selectedRange[1].toFixed(0)}
                </Text>
              </Flex>
              <RangeSlider
                min={priceRange[0]}
                max={priceRange[1]}
                step={1}
                value={selectedRange}
                onChange={(val) => setSelectedRange(val as [number, number])}
              >
                <RangeSliderTrack bg={sliderTrackBg}>
                  <RangeSliderFilledTrack bg="brand.500" />
                </RangeSliderTrack>
                <RangeSliderThumb index={0} boxSize={5} />
                <RangeSliderThumb index={1} boxSize={5} />
              </RangeSlider>
            </Box>
          )}
        </CardBody>
      </Card>

      {/* Quick Price Filters */}
      <Card bg={cardBg} shadow="sm" borderRadius="xl">
        <CardHeader pb={2}>
          <Heading size="sm">Quick Filters</Heading>
        </CardHeader>
        <CardBody pt={0}>
          <SimpleGrid columns={{ base: 2, md: 5 }} spacing={3}>
            {priceGroups.map((group) => (
              <Box
                key={group.label}
                p={3}
                borderRadius="lg"
                bg={useColorModeValue('gray.50', 'gray.700')}
                cursor="pointer"
                onClick={() => handleRangeSelect(group.min, group.max)}
                transition="all 0.2s"
                _hover={{ bg: useColorModeValue('brand.50', 'brand.900'), transform: 'scale(1.02)' }}
                textAlign="center"
              >
                <Text fontWeight="600" fontSize="sm">{group.label}</Text>
                <Badge colorScheme={group.count > 0 ? 'brand' : 'gray'} mt={1}>
                  {group.count} item{group.count !== 1 ? 's' : ''}
                </Badge>
              </Box>
            ))}
          </SimpleGrid>
        </CardBody>
      </Card>

      {/* Items Table */}
      <Card bg={cardBg} shadow="sm" borderRadius="xl">
        <CardHeader>
          <Heading size="sm">
            Items
            <Badge ml={2} colorScheme="brand">
              {filteredItems.length}
            </Badge>
            {selectedRange && (
              <Text as="span" fontSize="sm" fontWeight="normal" color="gray.500" ml={2}>
                (${selectedRange[0]} - ${selectedRange[1]})
              </Text>
            )}
          </Heading>
        </CardHeader>
        <CardBody pt={0}>
          {filteredItems.length === 0 ? (
            <Flex direction="column" align="center" py={8} color={emptyStateColor}>
              <Icon as={FiPackage} boxSize={8} mb={2} />
              <Text>No items in this price range</Text>
            </Flex>
          ) : (
            <ItemsTable
              items={filteredItems}
              onDelete={handleDelete}
              highlightColumn="price"
            />
          )}
        </CardBody>
      </Card>
    </VStack>
  );
}
