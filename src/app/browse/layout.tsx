import { Box } from '@chakra-ui/react';
import Sidebar from '../components/Sidebar';

export default function BrowseLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Box minH="100vh">
      <Sidebar />
      <Box ml={{ base: 0, md: '260px' }} p={{ base: 4, md: 8 }}>
        {children}
      </Box>
    </Box>
  );
}
