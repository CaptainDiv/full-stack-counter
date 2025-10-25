import { Transaction } from "@mysten/sui/transactions";
import { Button, Container, Flex, Heading, Text } from "@radix-ui/themes";
import { useSignAndExecuteTransaction, useSuiClientQuery } from "@mysten/dapp-kit";
import { useNetworkVariable } from "./networkConfig";
import ClipLoader from "react-spinners/ClipLoader";

export function Counter({ id }: { id: string }) {
  const counterPackageId = useNetworkVariable("counterPackageId");
  
  const { mutate: signAndExecute, isPending } = useSignAndExecuteTransaction();

  // Fetch counter data from blockchain
  const { data, refetch, isLoading, isError } = useSuiClientQuery("getObject", {
    id,
    options: {
      showContent: true,
      showOwner: true,
    },
  });

  // Extract counter data
  const counterData = data?.data?.content as any;
  const owner = (data?.data?.owner as any)?.AddressOwner || "Unknown";
  const value = counterData?.fields?.value || 0;

  console.log("📊 Counter data:", data);
  console.log("🔢 Current value:", value);
  console.log("👤 Owner:", owner);

  function increment() {
    console.log("🔼 Incrementing counter...");
    
    const tx = new Transaction();

    tx.moveCall({
      target: `${counterPackageId}::counter::inrement`,
      arguments: [tx.object(id)],
    });

    signAndExecute(
      {
        transaction: tx,
      },
      {
        onSuccess: async ({ digest }) => {
          console.log("✅ Increment successful! Digest:", digest);
          // Refetch counter data to update the display
          await refetch();
        },
        onError: (error) => {
          console.error("❌ Increment failed:", error);
        },
      },
    );
  }

  if (isLoading) {
    return (
      <Container>
        <Flex direction="column" gap="4" align="center">
          <ClipLoader size={50} />
          <Text>Loading counter...</Text>
        </Flex>
      </Container>
    );
  }

  if (isError) {
    return (
      <Container>
        <Heading color="red">Error loading counter!</Heading>
        <Text>Counter ID: {id}</Text>
      </Container>
    );
  }

  return (
    <Container>
      <Flex direction="column" gap="4" align="center">
        <Heading size="8">Counter</Heading>
        
        <Flex
          direction="column"
          gap="2"
          style={{
            background: "var(--gray-a3)",
            padding: "2rem",
            borderRadius: "8px",
            minWidth: "300px",
          }}
        >
          <Text size="2" color="gray">
            Counter Value:
          </Text>
          <Heading size="9" style={{ textAlign: "center" }}>
            {value}
          </Heading>
        </Flex>

        <Button
          size="3"
          onClick={increment}
          disabled={isPending}
          style={{ minWidth: "200px" }}
        >
          {isPending ? <ClipLoader size={20} /> : "Increment Counter"}
        </Button>

        <Flex direction="column" gap="1" style={{ marginTop: "2rem" }}>
          <Text size="1" color="gray">
            Owner: {owner.slice(0, 6)}...{owner.slice(-4)}
          </Text>
          <Text size="1" color="gray">
            Counter ID: {id.slice(0, 6)}...{id.slice(-4)}
          </Text>
        </Flex>
      </Flex>
    </Container>
  );
}