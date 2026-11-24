import { NextRequest, NextResponse } from 'next/server';
import { searchAllPlaces } from '@/lib/osmDiscovery';
import { BHOPAL_CENTER } from '@/lib/navigation';
import { Category } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q') || '';
    const locality = searchParams.get('locality') || 'All';
    const category = (searchParams.get('category') || 'all') as Category | 'all';
    const maxCost = Number(searchParams.get('maxCost')) || 0;
    const minRating = Number(searchParams.get('minRating')) || 0;
    const openNow = searchParams.get('openNow') === 'true';
    const pureVeg = searchParams.get('pureVeg') === 'true';
    const lat = Number(searchParams.get('lat')) || BHOPAL_CENTER.lat;
    const lng = Number(searchParams.get('lng')) || BHOPAL_CENTER.lng;
    const radiusKm = Number(searchParams.get('radius')) || 10;
    const page = Number(searchParams.get('page')) || 1;
    const limit = Number(searchParams.get('limit')) || 12;

    const data = await searchAllPlaces({
      query,
      locality,
      category,
      radiusKm,
      center: { lat, lng },
      minRating,
      maxCost,
      openNow,
      pureVeg,
      page,
      limit,
    });

    return NextResponse.json({
      success: true,
      count: data.results.length,
      totalCount: data.totalCount,
      page: data.page,
      totalPages: data.totalPages,
      hasMore: data.hasMore,
      userCoordinates: { lat, lng },
      results: data.results,
      attribution: data.attribution,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to search places',
      },
      { status: 500 }
    );
  }
}
