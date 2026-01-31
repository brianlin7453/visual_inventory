'use client';

import { useState, useCallback } from 'react';
import { useToast } from '@chakra-ui/react';
import type { InventoryItem, CreateInventoryInput, UpdateInventoryInput, ApiResponse } from '@/types/inventory';

export function useInventory() {
  const [isLoading, setIsLoading] = useState(false);
  const toast = useToast();

  const searchByBarcode = useCallback(async (barcode: string): Promise<InventoryItem | null> => {
    if (!barcode.trim()) {
      toast({
        title: 'Please enter a barcode',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
      return null;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`/api/items?barcode=${encodeURIComponent(barcode)}`);
      const data: ApiResponse<InventoryItem> = await response.json();

      if (!response.ok) {
        toast({
          title: 'Item not found',
          description: data.message || 'No item matches this barcode',
          status: 'info',
          duration: 3000,
          isClosable: true,
        });
        return null;
      }

      return data.data ?? null;
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to search for item',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const createItem = useCallback(async (input: CreateInventoryInput): Promise<InventoryItem | null> => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data: ApiResponse<InventoryItem> = await response.json();

      if (!response.ok) {
        toast({
          title: 'Error',
          description: data.error || 'Failed to create item',
          status: 'error',
          duration: 4000,
          isClosable: true,
        });
        return null;
      }

      toast({
        title: 'Success',
        description: 'Item added to inventory',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });

      return data.data ?? null;
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to create item',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const updateItem = useCallback(async (barcode: string, input: UpdateInventoryInput): Promise<InventoryItem | null> => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/items/${encodeURIComponent(barcode)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data: ApiResponse<InventoryItem> = await response.json();

      if (!response.ok) {
        toast({
          title: 'Error',
          description: data.error || 'Failed to update item',
          status: 'error',
          duration: 4000,
          isClosable: true,
        });
        return null;
      }

      toast({
        title: 'Success',
        description: 'Item updated successfully',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });

      return data.data ?? null;
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update item',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const deleteItem = useCallback(async (barcode: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/items/${encodeURIComponent(barcode)}`, {
        method: 'DELETE',
      });
      const data: ApiResponse = await response.json();

      if (!response.ok) {
        toast({
          title: 'Error',
          description: data.error || 'Failed to delete item',
          status: 'error',
          duration: 3000,
          isClosable: true,
        });
        return false;
      }

      toast({
        title: 'Success',
        description: 'Item removed from inventory',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });

      return true;
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete item',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  return {
    isLoading,
    searchByBarcode,
    createItem,
    updateItem,
    deleteItem,
  };
}
