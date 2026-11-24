import { NextRequest, NextResponse } from 'next/server';
import { BHOPAL_RESTAURANTS } from '@/data/bhopalPlaces';
import { OSM_BHOPAL_PLACES } from '@/data/osmBhopalPlaces';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const slug = searchParams.get('slug');

    if (!id && !slug) {
      return NextResponse.json(
        { success: false, error: 'Restaurant ID or slug is required' },
        { status: 400 }
      );
    }

    const allPlaces = [...BHOPAL_RESTAURANTS, ...OSM_BHOPAL_PLACES];
    const place = allPlaces.find(
      (r) => (id && (r.id === id || String(r.osmId) === id)) || (slug && r.slug === slug)
    );

    if (!place) {
      return NextResponse.json(
        { success: false, error: 'Restaurant not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      place,
    });
  } catch (error: unknown) {
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to fetch restaurant details',
      },
      { status: 500 }
    );
  }
}
