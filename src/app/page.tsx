import { Box } from '@chakra-ui/react';
import Sidebar from './components/Sidebar';
import ItemForm from './components/ItemForm';

export default function Home() {
  return (
    <Box minH="100vh">
      <Sidebar />
      <Box 
        ml={{ base: 0, md: '260px' }} 
        p={{ base: 4, md: 8 }}
        maxW="800px"
      >
        <ItemForm />
      </Box>
    </Box>
  );
}
