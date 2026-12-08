export async function configureAmplify(): Promise<boolean> {
  try {
    const response = await fetch('/amplify_outputs.json', { cache: 'no-store' });
    if (!response.ok) return false;
    const outputs = (await response.json()) as {
      missing?: boolean;
      auth?: { user_pool_id?: string };
      data?: { url?: string };
    };
    if (outputs.missing || !outputs.auth?.user_pool_id || !outputs.data?.url) return false;
    const { Amplify } = await import('aws-amplify');
    Amplify.configure(outputs);
    return true;
  } catch {
    return false;
  }
}
