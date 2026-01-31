"use client";

import { useState } from "react";
import {
  Box,
  Button,
  Card,
  CardBody,
  CardHeader,
  FormControl,
  FormLabel,
  FormErrorMessage,
  Heading,
  Input,
  Select,
  SimpleGrid,
  Textarea,
  VStack,
  HStack,
  useColorModeValue,
  Icon,
  InputGroup,
  InputLeftElement,
  InputRightElement,
  IconButton,
  Image,
  Flex,
  Text,
  Badge,
  Collapse,
  useToast,
} from "@chakra-ui/react";
import {
  FiPackage,
  FiDollarSign,
  FiMapPin,
  FiDroplet,
  FiTag,
  FiUser,
  FiSearch,
  FiEye,
  FiEyeOff,
  FiCheck,
} from "react-icons/fi";
import { useInventory } from "@/hooks/useInventory";
import { lookupBarcode, type BarcodeProduct } from "@/lib/barcode-api";
import {
  ITEM_TYPES,
  type CreateInventoryInput,
  type InventoryItem,
  type UpdateInventoryInput,
} from "@/types/inventory";

interface FormData {
  barcode: string;
  manufacturer: string;
  type: string;
  volume: string;
  price: string;
  location: string;
  description: string;
}

const initialFormData: FormData = {
  barcode: "",
  manufacturer: "",
  type: "",
  volume: "",
  price: "",
  location: "",
  description: "",
};

interface FormErrors {
  [key: string]: string;
}

interface ItemFormProps {
  initialItem?: InventoryItem;
  onSuccess?: (item: InventoryItem) => void;
}

export default function ItemForm({ initialItem, onSuccess }: ItemFormProps) {
  const isEditMode = !!initialItem;
  const [formData, setFormData] = useState<FormData>(
    initialItem
      ? {
          barcode: initialItem.barcode,
          manufacturer: initialItem.manufacturer,
          type: initialItem.type,
          volume: initialItem.volume,
          price: initialItem.price,
          location: initialItem.location,
          description: initialItem.description || "",
        }
      : initialFormData,
  );
  const [errors, setErrors] = useState<FormErrors>({});
  const [apiData, setApiData] = useState<BarcodeProduct | null>(null);
  const [isLookingUp, setIsLookingUp] = useState(false);
  const [showApiPanel, setShowApiPanel] = useState(false);
  const { createItem, updateItem, isLoading } = useInventory();
  const toast = useToast();

  const cardBg = useColorModeValue("white", "gray.800");
  const inputBg = useColorModeValue("gray.50", "gray.700");
  const apiPanelBg = useColorModeValue("blue.50", "blue.900");

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.barcode.trim()) {
      newErrors.barcode = "Barcode is required";
    }
    if (!formData.manufacturer.trim()) {
      newErrors.manufacturer = "Manufacturer is required";
    }
    if (!formData.type) {
      newErrors.type = "Type is required";
    }
    if (!formData.volume.trim()) {
      newErrors.volume = "Volume is required";
    }
    if (!formData.price.trim()) {
      newErrors.price = "Price is required";
    } else if (isNaN(parseFloat(formData.price))) {
      newErrors.price = "Price must be a valid number";
    }
    if (!formData.location.trim()) {
      newErrors.location = "Location is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleLookupBarcode = async () => {
    if (!formData.barcode.trim()) {
      toast({
        title: "Enter a barcode first",
        status: "warning",
        duration: 2000,
      });
      return;
    }

    setIsLookingUp(true);
    const result = await lookupBarcode(formData.barcode);
    setIsLookingUp(false);

    if (result && result.source !== "none") {
      setApiData(result);
      setShowApiPanel(true);
      toast({
        title: "Product found!",
        description: 'Click "Apply Details" to auto-fill the form',
        status: "success",
        duration: 3000,
      });
    } else {
      setApiData(null);
      toast({
        title: "No product found",
        description: "This barcode was not found in external databases",
        status: "info",
        duration: 3000,
      });
    }
  };

  const handleApplyApiData = () => {
    if (!apiData) return;

    setFormData((prev) => ({
      ...prev,
      manufacturer: apiData.brand || apiData.manufacturer || prev.manufacturer,
      volume: apiData.volume || prev.volume,
      description: apiData.name || apiData.description || prev.description,
    }));

    toast({
      title: "Details applied",
      description: "Form fields have been updated with product data",
      status: "success",
      duration: 2000,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    if (isEditMode) {
      // Update mode
      const updateInput: UpdateInventoryInput = {
        manufacturer: formData.manufacturer.trim(),
        type: formData.type,
        volume: formData.volume.trim(),
        price: formData.price.trim(),
        location: formData.location.trim(),
        description: formData.description.trim() || undefined,
      };

      const result = await updateItem(formData.barcode, updateInput);

      if (result) {
        onSuccess?.(result);
      }
    } else {
      // Create mode
      const input: CreateInventoryInput = {
        barcode: formData.barcode.trim(),
        manufacturer: formData.manufacturer.trim(),
        type: formData.type,
        volume: formData.volume.trim(),
        price: formData.price.trim(),
        location: formData.location.trim(),
        description: formData.description.trim() || undefined,
      };

      const result = await createItem(input);

      if (result) {
        setFormData(initialFormData);
        setErrors({});
        setApiData(null);
        setShowApiPanel(false);
        onSuccess?.(result);
      }
    }
  };

  return (
    <Card bg={cardBg} shadow="sm" borderRadius="xl">
      <CardHeader pb={2}>
        <Heading size="md" display="flex" alignItems="center" gap={2}>
          <Icon as={FiPackage} color="brand.500" />
          {isEditMode ? "Edit Item" : "Add New Item"}
        </Heading>
      </CardHeader>
      <CardBody>
        <form onSubmit={handleSubmit}>
          <VStack spacing={5} align="stretch">
            {/* Barcode - Full Width with Lookup Button */}
            <FormControl isInvalid={!!errors.barcode}>
              <FormLabel fontSize="sm" fontWeight="600">
                Barcode
              </FormLabel>
              <HStack>
                <InputGroup flex={1}>
                  <InputLeftElement pointerEvents="none">
                    <Icon as={FiTag} color="gray.400" />
                  </InputLeftElement>
                  <Input
                    name="barcode"
                    value={formData.barcode}
                    onChange={handleChange}
                    placeholder="Scan or enter barcode"
                    bg={inputBg}
                    isDisabled={isEditMode}
                    autoFocus={!isEditMode}
                  />
                </InputGroup>
                {!isEditMode && (
                  <Button
                    leftIcon={<FiSearch />}
                    onClick={handleLookupBarcode}
                    isLoading={isLookingUp}
                    loadingText="Looking up..."
                    variant="outline"
                    colorScheme="brand"
                  >
                    Lookup
                  </Button>
                )}
              </HStack>
              <FormErrorMessage>{errors.barcode}</FormErrorMessage>
              <Text fontSize="xs" color="gray.500" mt={1}>
                {isEditMode
                  ? "Barcode cannot be changed"
                  : 'Click "Lookup" to fetch product details from online databases'}
              </Text>
            </FormControl>

            {/* API Data Panel */}
            <Collapse in={showApiPanel && apiData !== null} animateOpacity>
              {apiData && (
                <Box
                  bg={apiPanelBg}
                  p={4}
                  borderRadius="xl"
                  borderWidth="1px"
                  borderColor="blue.200"
                >
                  <Flex justify="space-between" align="start" mb={3}>
                    <HStack>
                      <Icon as={FiEye} color="blue.500" />
                      <Text
                        fontWeight="600"
                        color="blue.700"
                        _dark={{ color: "blue.200" }}
                      >
                        Product Found
                      </Text>
                      <Badge
                        colorScheme={
                          apiData.source === "upcitemdb" ? "blue" : "green"
                        }
                        size="sm"
                      >
                        {apiData.source === "upcitemdb"
                          ? "UPCitemdb"
                          : "Open Food Facts"}
                      </Badge>
                    </HStack>
                    <IconButton
                      aria-label="Close panel"
                      icon={<FiEyeOff />}
                      size="sm"
                      variant="ghost"
                      onClick={() => setShowApiPanel(false)}
                    />
                  </Flex>

                  <HStack spacing={4} align="start">
                    {/* Product Image */}
                    {apiData.imageUrl && (
                      <Image
                        src={apiData.imageUrl}
                        alt={apiData.name}
                        boxSize="100px"
                        objectFit="contain"
                        borderRadius="md"
                        bg="white"
                        p={2}
                      />
                    )}

                    {/* Product Details */}
                    <VStack align="start" spacing={1} flex={1}>
                      <Text fontWeight="600">{apiData.name}</Text>
                      {apiData.brand && (
                        <Text
                          fontSize="sm"
                          color="gray.600"
                          _dark={{ color: "gray.300" }}
                        >
                          Brand: {apiData.brand}
                        </Text>
                      )}
                      {apiData.volume && (
                        <Text
                          fontSize="sm"
                          color="gray.600"
                          _dark={{ color: "gray.300" }}
                        >
                          Volume: {apiData.volume}
                        </Text>
                      )}
                      {apiData.category && (
                        <Text
                          fontSize="sm"
                          color="gray.600"
                          _dark={{ color: "gray.300" }}
                        >
                          Category: {apiData.category}
                        </Text>
                      )}
                    </VStack>
                  </HStack>

                  <Button
                    leftIcon={<FiCheck />}
                    colorScheme="blue"
                    size="sm"
                    mt={3}
                    onClick={handleApplyApiData}
                  >
                    Apply Details to Form
                  </Button>
                </Box>
              )}
            </Collapse>

            {/* Two Column Grid */}
            <SimpleGrid columns={{ base: 1, md: 2 }} spacing={5}>
              <FormControl isInvalid={!!errors.manufacturer}>
                <FormLabel fontSize="sm" fontWeight="600">
                  Manufacturer
                </FormLabel>
                <InputGroup>
                  <InputLeftElement pointerEvents="none">
                    <Icon as={FiUser} color="gray.400" />
                  </InputLeftElement>
                  <Input
                    name="manufacturer"
                    value={formData.manufacturer}
                    onChange={handleChange}
                    placeholder="Brand or manufacturer"
                    bg={inputBg}
                  />
                </InputGroup>
                <FormErrorMessage>{errors.manufacturer}</FormErrorMessage>
              </FormControl>

              <FormControl isInvalid={!!errors.type}>
                <FormLabel fontSize="sm" fontWeight="600">
                  Type
                </FormLabel>
                <Select
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  placeholder="Select type"
                  bg={inputBg}
                >
                  {ITEM_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </Select>
                <FormErrorMessage>{errors.type}</FormErrorMessage>
              </FormControl>

              <FormControl isInvalid={!!errors.volume}>
                <FormLabel fontSize="sm" fontWeight="600">
                  Volume
                </FormLabel>
                <InputGroup>
                  <InputLeftElement pointerEvents="none">
                    <Icon as={FiDroplet} color="gray.400" />
                  </InputLeftElement>
                  <Input
                    name="volume"
                    value={formData.volume}
                    onChange={handleChange}
                    placeholder="e.g., 750ml"
                    bg={inputBg}
                  />
                </InputGroup>
                <FormErrorMessage>{errors.volume}</FormErrorMessage>
              </FormControl>

              <FormControl isInvalid={!!errors.price}>
                <FormLabel fontSize="sm" fontWeight="600">
                  Price
                </FormLabel>
                <InputGroup>
                  <InputLeftElement pointerEvents="none">
                    <Icon as={FiDollarSign} color="gray.400" />
                  </InputLeftElement>
                  <Input
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="0.00"
                    bg={inputBg}
                  />
                </InputGroup>
                <FormErrorMessage>{errors.price}</FormErrorMessage>
              </FormControl>
            </SimpleGrid>

            {/* Location - Full Width */}
            <FormControl isInvalid={!!errors.location}>
              <FormLabel fontSize="sm" fontWeight="600">
                Location
              </FormLabel>
              <InputGroup>
                <InputLeftElement pointerEvents="none">
                  <Icon as={FiMapPin} color="gray.400" />
                </InputLeftElement>
                <Input
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="Storage location or aisle"
                  bg={inputBg}
                />
              </InputGroup>
              <FormErrorMessage>{errors.location}</FormErrorMessage>
            </FormControl>

            {/* Description - Full Width */}
            <FormControl>
              <FormLabel fontSize="sm" fontWeight="600">
                Description
                <Box as="span" color="gray.400" fontWeight="normal" ml={1}>
                  (optional)
                </Box>
              </FormLabel>
              <Textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Additional notes about this item"
                bg={inputBg}
                rows={3}
                resize="vertical"
              />
            </FormControl>

            {/* Submit Button */}
            <Button
              type="submit"
              size="lg"
              isLoading={isLoading}
              loadingText={isEditMode ? "Saving..." : "Adding Item..."}
              mt={2}
              colorScheme={isEditMode ? "blue" : "green"}
            >
              {isEditMode ? "Save Changes" : "Add to Inventory"}
            </Button>
          </VStack>
        </form>
      </CardBody>
    </Card>
  );
}
