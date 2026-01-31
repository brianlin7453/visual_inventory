"use client";

import { useState } from "react";
import {
  Box,
  Button,
  Card,
  CardBody,
  CardHeader,
  Flex,
  Heading,
  Icon,
  IconButton,
  Image,
  Input,
  InputGroup,
  InputLeftElement,
  InputRightElement,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  Table,
  TableContainer,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useColorModeValue,
  useDisclosure,
  Badge,
  Tooltip,
  VStack,
  HStack,
  Kbd,
  Spinner,
  Divider,
  SimpleGrid,
} from "@chakra-ui/react";
import {
  FiSearch,
  FiX,
  FiTrash2,
  FiPackage,
  FiAlertCircle,
  FiEye,
  FiExternalLink,
  FiEdit2,
} from "react-icons/fi";
import Sidebar from "../components/Sidebar";
import ItemForm from "../components/ItemForm";
import { useInventory } from "@/hooks/useInventory";
import { lookupBarcode, type BarcodeProduct } from "@/lib/barcode-api";
import type { InventoryItem } from "@/types/inventory";

interface SearchResult extends InventoryItem {
  apiData?: BarcodeProduct | null;
  isLookingUp?: boolean;
}

function getBadgeColor(type: string) {
  switch (type.toLowerCase()) {
    case "wine":
      return "purple";
    case "liquor":
      return "orange";
    default:
      return "gray";
  }
}

export default function SearchPage() {
  const [barcode, setBarcode] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<BarcodeProduct | null>(
    null,
  );
  const [selectedBarcode, setSelectedBarcode] = useState<string>("");
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const { searchByBarcode, deleteItem, isLoading } = useInventory();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const {
    isOpen: isEditOpen,
    onOpen: onEditOpen,
    onClose: onEditClose,
  } = useDisclosure();

  const cardBg = useColorModeValue("white", "gray.800");
  const inputBg = useColorModeValue("gray.50", "gray.700");
  const emptyStateColor = useColorModeValue("gray.400", "gray.500");
  const modalBg = useColorModeValue("white", "gray.800");

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!barcode.trim()) return;

    const searchBarcode = barcode.trim();

    // Check if already in results
    const exists = searchResults.some((item) => item.barcode === searchBarcode);
    if (exists) {
      setBarcode("");
      return;
    }

    // Add a loading placeholder
    const loadingResult: SearchResult = {
      barcode: searchBarcode,
      manufacturer: "Loading...",
      type: "-",
      volume: "-",
      price: "-",
      location: "-",
      description: null,
      isLookingUp: true,
    };
    setSearchResults((prev) => [loadingResult, ...prev]);
    setBarcode("");

    // Search local database and API in parallel
    const [localResult, apiResult] = await Promise.all([
      searchByBarcode(searchBarcode),
      lookupBarcode(searchBarcode),
    ]);

    // Update the result with actual data
    setSearchResults((prev) => {
      return prev.map((item) => {
        if (item.barcode !== searchBarcode) return item;

        if (localResult) {
          // Found in local database
          return {
            ...localResult,
            apiData: apiResult,
            isLookingUp: false,
          };
        } else {
          // Not in local database, show API data or not found
          return {
            barcode: searchBarcode,
            manufacturer:
              apiResult?.brand || apiResult?.manufacturer || "Not Found",
            type: "-",
            volume: apiResult?.volume || "-",
            price: "-",
            location: "-",
            description: apiResult?.name || "No item found with this barcode",
            apiData: apiResult,
            isLookingUp: false,
          };
        }
      });
    });
  };

  const handleViewApiData = (result: SearchResult) => {
    if (result.apiData) {
      setSelectedProduct(result.apiData);
      setSelectedBarcode(result.barcode);
      onOpen();
    }
  };

  const handleRemoveResult = (barcodeToRemove: string) => {
    setSearchResults((prev) =>
      prev.filter((item) => item.barcode !== barcodeToRemove),
    );
  };

  const handleClearAll = () => {
    setSearchResults([]);
  };

  const handleDelete = async (barcodeToDelete: string) => {
    const success = await deleteItem(barcodeToDelete);
    if (success) {
      handleRemoveResult(barcodeToDelete);
    }
  };

  const handleEditItem = (item: SearchResult) => {
    setEditingItem(item);
    onEditOpen();
  };

  const handleEditSuccess = (updatedItem: InventoryItem) => {
    // Update the search results with the updated item
    setSearchResults((prev) =>
      prev.map((item) =>
        item.barcode === updatedItem.barcode
          ? { ...updatedItem, apiData: item.apiData, isLookingUp: false }
          : item,
      ),
    );
    onEditClose();
    setEditingItem(null);
  };

  return (
    <Box minH="100vh">
      <Sidebar />
      <Box ml={{ base: 0, md: "260px" }} p={{ base: 4, md: 8 }}>
        <VStack spacing={6} align="stretch">
          {/* Search Card */}
          <Card bg={cardBg} shadow="sm" borderRadius="xl">
            <CardHeader pb={2}>
              <Heading size="md" display="flex" alignItems="center" gap={2}>
                <Icon as={FiSearch} color="brand.500" />
                Barcode Search
              </Heading>
              <Text fontSize="sm" color="gray.500" mt={1}>
                Scan or enter a barcode to look up items. Product details are
                fetched automatically.
              </Text>
            </CardHeader>
            <CardBody>
              <form onSubmit={handleSearch}>
                <Flex gap={3}>
                  <InputGroup size="lg" flex={1}>
                    <InputLeftElement pointerEvents="none">
                      <Icon as={FiSearch} color="gray.400" />
                    </InputLeftElement>
                    <Input
                      value={barcode}
                      onChange={(e) => setBarcode(e.target.value)}
                      placeholder="Scan or type barcode..."
                      bg={inputBg}
                      autoFocus
                    />
                    {barcode && (
                      <InputRightElement>
                        <IconButton
                          aria-label="Clear input"
                          icon={<FiX />}
                          size="sm"
                          variant="ghost"
                          onClick={() => setBarcode("")}
                        />
                      </InputRightElement>
                    )}
                  </InputGroup>
                  <Button type="submit" size="lg" isLoading={isLoading} px={8}>
                    Search
                  </Button>
                </Flex>
                <HStack mt={2} spacing={1}>
                  <Text fontSize="xs" color="gray.500">
                    Press
                  </Text>
                  <Kbd fontSize="xs">Enter</Kbd>
                  <Text fontSize="xs" color="gray.500">
                    to search. Click the
                  </Text>
                  <Icon as={FiEye} color="brand.500" boxSize={3} />
                  <Text fontSize="xs" color="gray.500">
                    icon to view product details from API.
                  </Text>
                </HStack>
              </form>
            </CardBody>
          </Card>

          {/* Results Card */}
          <Card bg={cardBg} shadow="sm" borderRadius="xl">
            <CardHeader>
              <Flex justify="space-between" align="center">
                <Heading size="md">
                  Search Results
                  {searchResults.length > 0 && (
                    <Badge ml={2} colorScheme="brand" fontSize="sm">
                      {searchResults.length}
                    </Badge>
                  )}
                </Heading>
                {searchResults.length > 0 && (
                  <Button
                    size="sm"
                    variant="ghost"
                    colorScheme="red"
                    leftIcon={<FiTrash2 />}
                    onClick={handleClearAll}
                  >
                    Clear All
                  </Button>
                )}
              </Flex>
            </CardHeader>
            <CardBody pt={0}>
              {searchResults.length === 0 ? (
                <Flex
                  direction="column"
                  align="center"
                  justify="center"
                  py={12}
                  color={emptyStateColor}
                >
                  <Icon as={FiPackage} boxSize={12} mb={4} />
                  <Text fontWeight="500">No search results yet</Text>
                  <Text fontSize="sm" mt={1}>
                    Scan a barcode to look up items
                  </Text>
                </Flex>
              ) : (
                <TableContainer>
                  <Table variant="simple">
                    <Thead>
                      <Tr>
                        <Th>Product</Th>
                        <Th>Type</Th>
                        <Th>Volume</Th>
                        <Th>Location</Th>
                        <Th isNumeric>Price</Th>
                        <Th w="120px">Actions</Th>
                      </Tr>
                    </Thead>
                    <Tbody>
                      {searchResults.map((item) => {
                        const isNotFound = item.manufacturer === "Not Found";
                        const isLoading = item.isLookingUp;
                        const hasApiData =
                          item.apiData && item.apiData.source !== "none";
                        const hasImage = item.apiData?.imageUrl;

                        return (
                          <Tr key={item.barcode} opacity={isNotFound ? 0.6 : 1}>
                            <Td>
                              <HStack spacing={3}>
                                {/* Thumbnail */}
                                {hasImage ? (
                                  <Image
                                    src={item.apiData!.imageUrl!}
                                    alt={item.manufacturer}
                                    boxSize="40px"
                                    objectFit="contain"
                                    borderRadius="md"
                                    bg="white"
                                    p={1}
                                    fallback={
                                      <Flex
                                        boxSize="40px"
                                        bg="gray.100"
                                        borderRadius="md"
                                        align="center"
                                        justify="center"
                                      >
                                        <Icon as={FiPackage} color="gray.400" />
                                      </Flex>
                                    }
                                  />
                                ) : (
                                  <Flex
                                    boxSize="40px"
                                    bg={useColorModeValue(
                                      "gray.100",
                                      "gray.700",
                                    )}
                                    borderRadius="md"
                                    align="center"
                                    justify="center"
                                  >
                                    {isLoading ? (
                                      <Spinner size="sm" color="brand.500" />
                                    ) : (
                                      <Icon as={FiPackage} color="gray.400" />
                                    )}
                                  </Flex>
                                )}
                                <VStack align="start" spacing={0}>
                                  <Text fontWeight="500">
                                    {isLoading ? (
                                      <HStack spacing={2}>
                                        <Spinner size="xs" />
                                        <Text>Looking up...</Text>
                                      </HStack>
                                    ) : isNotFound ? (
                                      <HStack spacing={1}>
                                        <Icon
                                          as={FiAlertCircle}
                                          color="orange.500"
                                        />
                                        <Text color="orange.500">
                                          {item.apiData?.name ||
                                            "Not in Database"}
                                        </Text>
                                      </HStack>
                                    ) : (
                                      item.manufacturer
                                    )}
                                  </Text>
                                  <Text fontSize="xs" color="gray.500">
                                    {item.barcode}
                                  </Text>
                                  {hasApiData && (
                                    <Badge
                                      size="xs"
                                      colorScheme={
                                        item.apiData!.source === "upcitemdb"
                                          ? "blue"
                                          : "green"
                                      }
                                      fontSize="9px"
                                    >
                                      {item.apiData!.source === "upcitemdb"
                                        ? "UPCitemdb"
                                        : "OpenFoodFacts"}
                                    </Badge>
                                  )}
                                </VStack>
                              </HStack>
                            </Td>
                            <Td>
                              {!isNotFound &&
                                !isLoading &&
                                item.type !== "-" && (
                                  <Badge colorScheme={getBadgeColor(item.type)}>
                                    {item.type}
                                  </Badge>
                                )}
                            </Td>
                            <Td>
                              {isLoading
                                ? "-"
                                : item.apiData?.volume || item.volume}
                            </Td>
                            <Td>{isLoading ? "-" : item.location}</Td>
                            <Td isNumeric fontWeight="600">
                              {isLoading || isNotFound ? "-" : `$${item.price}`}
                            </Td>
                            <Td>
                              <HStack spacing={1}>
                                {/* View API Data Button */}
                                {hasApiData && (
                                  <Tooltip label="View product details from API">
                                    <IconButton
                                      aria-label="View API data"
                                      icon={<FiEye />}
                                      size="sm"
                                      variant="ghost"
                                      colorScheme="brand"
                                      onClick={() => handleViewApiData(item)}
                                    />
                                  </Tooltip>
                                )}
                                {/* Edit Button - Only for items in database */}
                                {!isNotFound && !isLoading && (
                                  <Tooltip label="Edit item">
                                    <IconButton
                                      aria-label="Edit item"
                                      icon={<FiEdit2 />}
                                      size="sm"
                                      variant="ghost"
                                      colorScheme="blue"
                                      onClick={() => handleEditItem(item)}
                                    />
                                  </Tooltip>
                                )}
                                <Tooltip label="Remove from results">
                                  <IconButton
                                    aria-label="Remove from results"
                                    icon={<FiX />}
                                    size="sm"
                                    variant="ghost"
                                    onClick={() =>
                                      handleRemoveResult(item.barcode)
                                    }
                                    isDisabled={isLoading}
                                  />
                                </Tooltip>
                                {!isNotFound && !isLoading && (
                                  <Tooltip label="Delete from inventory">
                                    <IconButton
                                      aria-label="Delete item"
                                      icon={<FiTrash2 />}
                                      size="sm"
                                      variant="ghost"
                                      colorScheme="red"
                                      onClick={() => handleDelete(item.barcode)}
                                    />
                                  </Tooltip>
                                )}
                              </HStack>
                            </Td>
                          </Tr>
                        );
                      })}
                    </Tbody>
                  </Table>
                </TableContainer>
              )}
            </CardBody>
          </Card>
        </VStack>
      </Box>

      {/* API Data Modal */}
      <Modal isOpen={isOpen} onClose={onClose} size="lg">
        <ModalOverlay />
        <ModalContent bg={modalBg} borderRadius="xl">
          <ModalHeader>
            <HStack>
              <Icon as={FiEye} color="brand.500" />
              <Text>Product Details</Text>
            </HStack>
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            {selectedProduct && (
              <VStack spacing={4} align="stretch">
                {/* Product Image */}
                {selectedProduct.imageUrl && (
                  <Flex
                    justify="center"
                    bg={useColorModeValue("gray.50", "gray.700")}
                    p={4}
                    borderRadius="xl"
                  >
                    <Image
                      src={selectedProduct.imageUrl}
                      alt={selectedProduct.name}
                      maxH="200px"
                      objectFit="contain"
                      borderRadius="md"
                    />
                  </Flex>
                )}

                {/* Product Info */}
                <VStack align="stretch" spacing={3}>
                  <Box>
                    <Text
                      fontSize="xs"
                      color="gray.500"
                      fontWeight="600"
                      textTransform="uppercase"
                    >
                      Product Name
                    </Text>
                    <Text fontSize="lg" fontWeight="600">
                      {selectedProduct.name || "Unknown"}
                    </Text>
                  </Box>

                  <Divider />

                  <SimpleGrid columns={2} spacing={4}>
                    <Box>
                      <Text
                        fontSize="xs"
                        color="gray.500"
                        fontWeight="600"
                        textTransform="uppercase"
                      >
                        Brand
                      </Text>
                      <Text>{selectedProduct.brand || "-"}</Text>
                    </Box>
                    <Box>
                      <Text
                        fontSize="xs"
                        color="gray.500"
                        fontWeight="600"
                        textTransform="uppercase"
                      >
                        Volume
                      </Text>
                      <Text>{selectedProduct.volume || "-"}</Text>
                    </Box>
                    <Box>
                      <Text
                        fontSize="xs"
                        color="gray.500"
                        fontWeight="600"
                        textTransform="uppercase"
                      >
                        Category
                      </Text>
                      <Text>{selectedProduct.category || "-"}</Text>
                    </Box>
                    <Box>
                      <Text
                        fontSize="xs"
                        color="gray.500"
                        fontWeight="600"
                        textTransform="uppercase"
                      >
                        Data Source
                      </Text>
                      <Badge
                        colorScheme={
                          selectedProduct.source === "upcitemdb"
                            ? "blue"
                            : "green"
                        }
                      >
                        {selectedProduct.source === "upcitemdb"
                          ? "UPCitemdb"
                          : "Open Food Facts"}
                      </Badge>
                    </Box>
                  </SimpleGrid>

                  {selectedProduct.description && (
                    <>
                      <Divider />
                      <Box>
                        <Text
                          fontSize="xs"
                          color="gray.500"
                          fontWeight="600"
                          textTransform="uppercase"
                        >
                          Description
                        </Text>
                        <Text fontSize="sm">{selectedProduct.description}</Text>
                      </Box>
                    </>
                  )}

                  {selectedProduct.ingredients && (
                    <>
                      <Divider />
                      <Box>
                        <Text
                          fontSize="xs"
                          color="gray.500"
                          fontWeight="600"
                          textTransform="uppercase"
                        >
                          Ingredients
                        </Text>
                        <Text fontSize="sm">{selectedProduct.ingredients}</Text>
                      </Box>
                    </>
                  )}

                  <Divider />

                  <Box>
                    <Text
                      fontSize="xs"
                      color="gray.500"
                      fontWeight="600"
                      textTransform="uppercase"
                    >
                      Barcode
                    </Text>
                    <Text fontFamily="mono">{selectedBarcode}</Text>
                  </Box>
                </VStack>
              </VStack>
            )}
          </ModalBody>
        </ModalContent>
      </Modal>

      {/* Edit Item Modal */}
      <Modal isOpen={isEditOpen} onClose={onEditClose} size="2xl">
        <ModalOverlay />
        <ModalContent bg={modalBg} borderRadius="xl">
          <ModalHeader>
            <HStack>
              <Icon as={FiEdit2} color="blue.500" />
              <Text>Edit Item</Text>
            </HStack>
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            {editingItem && (
              <ItemForm
                initialItem={editingItem}
                onSuccess={handleEditSuccess}
              />
            )}
          </ModalBody>
        </ModalContent>
      </Modal>
    </Box>
  );
}
