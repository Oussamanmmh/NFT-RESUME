import { NextResponse } from 'next/server';

// POST /api/upload-metadata
// Expects JSON: { resume: { ... } }
// Uses Pinata pinJSONToIPFS via JWT stored in PINATA_JWT (server-side only)
export async function POST(req: Request) {
  try {
    if (req.method !== 'POST') {
      return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
    }

    const body = await req.json().catch(() => null);
    if (!body) return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
    const { resume } = body || {};
    if (!resume) return NextResponse.json({ error: 'Missing resume' }, { status: 400 });

    const jwt = process.env.PINATA_JWT;
    if (!jwt) {
      return NextResponse.json({
        error: 'Pinata not configured',
        hint: 'Set PINATA_JWT in project root .env (NOT .env.local). Restart dev server.'
      }, { status: 500 });
    }

    // Basic size guard (avoid extremely large submissions)
    const serialized = JSON.stringify(resume);
    if (serialized.length > 50_000) {
      return NextResponse.json({ error: 'Resume data too large' }, { status: 413 });
    }

    const metadata = {
      name: `Resume NFT - ${resume.name || 'Unknown'}`,
      description: 'On-chain resume NFT stored on IPFS via Pinata',
      attributes: [
        { trait_type: 'Skills', value: (resume.skills || []).join(', ') },
        { trait_type: 'ExperienceCount', value: (resume.experience || []).length },
        { trait_type: 'EducationCount', value: (resume.education || []).length }
      ],
      properties: {
        education: resume.education || [],
        experience: resume.experience || [],
        projects: resume.projects || [],
        skills: resume.skills || []
      }
    };

    const pinReqBody = {
      pinataContent: metadata,
      pinataMetadata: { name: `resume-${(resume.name || 'anon').replace(/[^a-z0-9-_]/gi, '_').toLowerCase()}` }
    };

    const pinRes = await fetch('https://api.pinata.cloud/pinning/pinJSONToIPFS', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${jwt}`
      },
      body: JSON.stringify(pinReqBody)
    });

    const raw = await pinRes.text();
    if (!pinRes.ok) {
      let parsed: any = null;
      try { parsed = JSON.parse(raw); } catch {}
      const details = parsed?.error || parsed?.message || raw;
      const status = pinRes.status;
      return NextResponse.json({ error: 'Pinata upload failed', status, details }, { status: 502 });
    }

    let json: any = null;
    try { json = JSON.parse(raw); } catch (e) {
      return NextResponse.json({ error: 'Invalid JSON from Pinata', raw }, { status: 502 });
    }

    const cid = json.IpfsHash;
    if (!cid) return NextResponse.json({ error: 'No CID returned', response: json }, { status: 502 });

    const tokenURI = `ipfs://${cid}`;
    return NextResponse.json({ tokenURI, cid });
  } catch (e: any) {
    return NextResponse.json({ error: e.message || 'Server error', stack: process.env.NODE_ENV === 'development' ? e.stack : undefined }, { status: 500 });
  }
}
