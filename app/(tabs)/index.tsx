import { ScrollView, Text, View, TouchableOpacity, FlatList, Image } from 'react-native';
import { useState, useEffect } from 'react';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';

interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  type: 'movie' | 'series' | 'live';
}

interface Media {
  id: string;
  title: string;
  poster: string;
  rating: number;
}

export default function HomeScreen() {
  const colors = useColors();
  const [categories, setCategories] = useState<Category[]>([]);
  const [recentlyWatched, setRecentlyWatched] = useState<Media[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Placeholder categories
      const mockCategories: Category[] = [
        {
          id: 'movies',
          name: 'Movies',
          description: 'Popular movies',
          icon: 'film',
          type: 'movie',
        },
        {
          id: 'series',
          name: 'TV Series',
          description: 'Popular TV series',
          icon: 'tv',
          type: 'series',
        },
        {
          id: 'live',
          name: 'Live TV',
          description: 'Live television',
          icon: 'broadcast',
          type: 'live',
        },
        {
          id: 'anime',
          name: 'Anime',
          description: 'Anime series',
          icon: 'sparkles',
          type: 'series',
        },
      ];

      setCategories(mockCategories);
      setRecentlyWatched([]);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer className="p-6 bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="gap-8">
          {/* Header */}
          <View className="items-start gap-2">
            <Text className="text-4xl font-bold text-foreground">Lampac</Text>
            <Text className="text-base text-muted">Media Aggregation Platform</Text>
          </View>

          {/* Featured Carousel */}
          <View className="w-full h-48 bg-surface rounded-2xl overflow-hidden border border-border">
            <View className="flex-1 items-center justify-center">
              <Text className="text-lg font-semibold text-foreground">Featured Content</Text>
              <Text className="text-sm text-muted mt-2">Coming soon</Text>
            </View>
          </View>

          {/* Categories Section */}
          <View className="gap-4">
            <Text className="text-2xl font-bold text-foreground">Browse</Text>
            <View className="flex-row flex-wrap gap-3">
              {categories.map((category) => (
                <TouchableOpacity
                  key={category.id}
                  className="flex-1 min-w-[45%] bg-surface rounded-xl p-4 border border-border active:opacity-80"
                  onPress={() => {
                    // Navigate to category
                  }}
                >
                  <Text className="text-lg font-semibold text-foreground text-center">
                    {category.name}
                  </Text>
                  <Text className="text-xs text-muted text-center mt-1">
                    {category.description}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Recently Watched Section */}
          {recentlyWatched.length > 0 && (
            <View className="gap-4">
              <Text className="text-2xl font-bold text-foreground">Continue Watching</Text>
              <FlatList
                data={recentlyWatched}
                keyExtractor={(item) => item.id}
                horizontal
                showsHorizontalScrollIndicator={false}
                renderItem={({ item }) => (
                  <TouchableOpacity className="mr-3 active:opacity-80">
                    <View className="w-32 h-48 bg-surface rounded-lg overflow-hidden border border-border">
                      <Text className="flex-1 items-center justify-center text-xs text-muted">
                        {item.title}
                      </Text>
                    </View>
                  </TouchableOpacity>
                )}
              />
            </View>
          )}

          {/* Quick Actions */}
          <View className="gap-3">
            <TouchableOpacity className="bg-primary px-6 py-4 rounded-xl active:opacity-80">
              <Text className="text-background font-semibold text-center text-lg">Search</Text>
            </TouchableOpacity>
            <TouchableOpacity className="bg-surface border border-border px-6 py-4 rounded-xl active:opacity-80">
              <Text className="text-foreground font-semibold text-center text-lg">My Bookmarks</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
