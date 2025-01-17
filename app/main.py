import socket  # noqa: F401

def create_message(correlation_id):
    # Calculate the size of the header (4 bytes for message_size + 4 bytes for correlation_id)
    header_size = 4 + 4
    message_size = header_size.to_bytes(4, byteorder="big")  # 4 bytes for message_size
    correlation_id_bytes = correlation_id.to_bytes(4, byteorder="big")  # 4 bytes for correlation_id
    return message_size + correlation_id_bytes  # Combine message_size and correlation_id

def handle_client(client):
    try:
        client.recv(1024)  # Receive data from the client
        response = create_message(7)  # Create response with hard-coded correlation_id of 7
        client.sendall(response)  # Send the response to the client
    except Exception as e:
        print(f"Error handling client: {e}")  # Log any errors
    finally:
        client.close()  # Ensure the client connection is closed

# ... existing code ...


def main():
    server = socket.create_server(("localhost", 9092), reuse_port=True)
    server.accept() # wait for client

    while True:
        client, addr = server.accept()
        handle_client(client)


if __name__ == "__main__":
    main()
