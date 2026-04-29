const THREADS_API_BASE = "https://graph.threads.net/v1.0";

export interface ThreadsPostResult {
  id: string;
  permalink?: string;
}

export async function postToThreads(
  userId: string,
  accessToken: string,
  text: string,
  imageUrl?: string | null
): Promise<ThreadsPostResult> {
  // Step 1: Create a media container
  const createUrl = `${THREADS_API_BASE}/${userId}/threads`;
  const createBody: Record<string, string> = {
    text,
    access_token: accessToken,
  };

  if (imageUrl) {
    createBody.media_type = "IMAGE";
    createBody.image_url = imageUrl;
  } else {
    createBody.media_type = "TEXT";
  }

  const createRes = await fetch(createUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(createBody),
  });

  if (!createRes.ok) {
    const err = await createRes.text();
    throw new Error(`Threads create container failed: ${err}`);
  }

  const { id: containerId } = (await createRes.json()) as { id: string };

  // Step 2: Wait briefly for media processing
  await new Promise((r) => setTimeout(r, 2000));

  // Step 3: Publish the container
  const publishUrl = `${THREADS_API_BASE}/${userId}/threads_publish`;
  const publishRes = await fetch(publishUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      creation_id: containerId,
      access_token: accessToken,
    }),
  });

  if (!publishRes.ok) {
    const err = await publishRes.text();
    throw new Error(`Threads publish failed: ${err}`);
  }

  const result = (await publishRes.json()) as { id: string };

  return { id: result.id };
}
