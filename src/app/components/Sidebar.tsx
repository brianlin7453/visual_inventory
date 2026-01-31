"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  Box,
  Flex,
  Icon,
  Text,
  VStack,
  useColorModeValue,
  useColorMode,
  IconButton,
  Tooltip,
  Divider,
} from "@chakra-ui/react";
import {
  FiHome,
  FiSearch,
  FiSun,
  FiMoon,
  FiPackage,
  FiUser,
  FiDollarSign,
} from "react-icons/fi";

interface NavItem {
  name: string;
  route: string;
  icon: typeof FiHome;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

const navSections: NavSection[] = [
  {
    title: "Main",
    items: [
      { name: "Add Item", route: "/", icon: FiHome },
      { name: "Barcode Search", route: "/search", icon: FiSearch },
    ],
  },
  {
    title: "Browse By",
    items: [
      { name: "Manufacturer", route: "/browse/manufacturer", icon: FiUser },
      { name: "Price", route: "/browse/price", icon: FiDollarSign },
    ],
  },
];

function NavLink({ item, isActive }: { item: NavItem; isActive: boolean }) {
  const activeBg = useColorModeValue("brand.50", "brand.900");
  const activeColor = useColorModeValue("brand.700", "brand.200");
  const hoverBg = useColorModeValue("gray.100", "gray.700");
  const textColor = useColorModeValue("gray.700", "gray.200");

  return (
    <Link href={item.route} style={{ textDecoration: "none", width: "100%" }}>
      <Flex
        align="center"
        px={4}
        py={3}
        borderRadius="lg"
        cursor="pointer"
        bg={isActive ? activeBg : "transparent"}
        color={isActive ? activeColor : textColor}
        fontWeight={isActive ? "600" : "500"}
        transition="all 0.2s"
        _hover={{
          bg: isActive ? activeBg : hoverBg,
          transform: "translateX(4px)",
        }}
        gap={3}
      >
        <Icon as={item.icon} boxSize={5} />
        <Text fontSize="sm">{item.name}</Text>
      </Flex>
    </Link>
  );
}

export default function Sidebar() {
  const pathname = usePathname();
  const { colorMode, toggleColorMode } = useColorMode();

  const bgColor = useColorModeValue("white", "gray.800");
  const borderColor = useColorModeValue("gray.200", "gray.700");
  const logoColor = useColorModeValue("brand.600", "brand.300");

  return (
    <Box
      as="nav"
      position="fixed"
      left={0}
      top={0}
      h="100vh"
      w="260px"
      bg={bgColor}
      borderRight="1px"
      borderRightColor={borderColor}
      display={{ base: "none", md: "block" }}
    >
      <Flex direction="column" h="full" py={6}>
        {/* Logo */}
        <Flex align="center" px={6} mb={8} gap={3}>
          <Flex
            align="center"
            justify="center"
            w={10}
            h={10}
            borderRadius="xl"
            bg="brand.500"
            color="white"
          >
            <Icon as={FiPackage} boxSize={5} />
          </Flex>
          <Box>
            <Text
              fontSize="lg"
              fontWeight="bold"
              color={logoColor}
              lineHeight="shorter"
            >
              Friendly Spirits
            </Text>
            <Text fontSize="xs" color="gray.500">
              Inventory System
            </Text>
          </Box>
        </Flex>

        {/* Navigation */}
        <VStack spacing={4} align="stretch" px={4} flex={1}>
          {navSections.map((section) => (
            <Box key={section.title}>
              <Text
                fontSize="xs"
                fontWeight="600"
                color="gray.500"
                textTransform="uppercase"
                letterSpacing="wider"
                px={4}
                mb={2}
              >
                {section.title}
              </Text>
              <VStack spacing={1} align="stretch">
                {section.items.map((item) => (
                  <NavLink
                    key={item.route}
                    item={item}
                    isActive={
                      pathname === item.route ||
                      pathname.startsWith(item.route + "/")
                    }
                  />
                ))}
              </VStack>
            </Box>
          ))}
        </VStack>

        {/* Bottom Section */}
        <Box px={4} mt="auto">
          <Divider mb={4} />
          <Flex align="center" justify="space-between" px={4}>
            <Text fontSize="sm" color="gray.500">
              {colorMode === "light" ? "Light" : "Dark"} Mode
            </Text>
            <Tooltip
              label={`Switch to ${colorMode === "light" ? "dark" : "light"} mode`}
            >
              <IconButton
                aria-label="Toggle color mode"
                icon={colorMode === "light" ? <FiMoon /> : <FiSun />}
                variant="ghost"
                size="sm"
                onClick={toggleColorMode}
              />
            </Tooltip>
          </Flex>
        </Box>
      </Flex>
    </Box>
  );
}
