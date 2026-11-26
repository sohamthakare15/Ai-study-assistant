export interface SampleTopic {
  id: string;
  title: string;
  category: string;
  text: string;
}

export const SAMPLE_MATERIALS: SampleTopic[] = [
  {
    id: "dbms",
    title: "DBMS: Normalization & ACID Properties",
    category: "Database Systems",
    text: `Database Management Systems (DBMS) Fundamentals and Transaction Processing

A Database Management System (DBMS) is specialized software designed to define, manipulate, retrieve, and manage data in a database. It serves as an interface between end-users and the database, ensuring that data is consistently organized and easily accessible.

1. ACID Properties of Transactions:
A transaction is a single logical unit of work that accesses and possibly modifies the contents of a database. To ensure integrity and consistency across system crashes and concurrent executions, transactions must satisfy the ACID properties:
- Atomicity: The "all or nothing" principle. Either all operations of the transaction are committed successfully to the database, or none are, and the transaction is aborted and rolled back.
- Consistency: A transaction must transition the database from one valid state to another valid state, preserving all defined database constraints (such as primary key, foreign key, and check constraints).
- Isolation: Concurrent execution of transactions yields a system state equivalent to if the transactions were executed serially. Intermediate transaction states remain invisible to other concurrent transactions.
- Durability: Once a transaction has committed, its changes are permanent in non-volatile storage and will survive even system crashes.

2. Database Normalization:
Normalization is the systematic process of organizing data in a relational database to minimize data redundancy and eliminate undesirable update, insertion, and deletion anomalies.
- First Normal Form (1NF): Requires that each table column contains atomic (indivisible) values, each record is unique, and no repeating groups exist.
- Second Normal Form (2NF): Meets 1NF requirements and ensures that all non-key attributes are fully functionally dependent on the entire primary key (eliminating partial dependency in composite keys).
- Third Normal Form (3NF): Meets 2NF requirements and eliminates transitive functional dependencies, meaning non-prime attributes must depend only on candidate keys and never on other non-prime attributes.
- Boyce-Codd Normal Form (BCNF): A stricter version of 3NF where for every functional dependency X -> Y, X must be a super key.

3. Database Keys:
- Primary Key: A candidate key chosen by the database designer to uniquely identify tuples in a table. It cannot accept NULL values.
- Candidate Key: A minimal set of attributes that can uniquely identify a tuple.
- Foreign Key: An attribute or set of attributes in one relation that references the primary key of another relation, enforcing referential integrity.`,
  },
  {
    id: "os",
    title: "Operating Systems: Concurrency & Deadlocks",
    category: "Operating Systems",
    text: `Operating Systems: Process Synchronization, Critical Sections & Deadlocks

In modern multiprogramming operating systems, multiple concurrent processes share system resources such as the CPU, memory, and I/O devices. Managing process interactions is crucial for correct system operation.

1. The Critical Section Problem:
A critical section is a segment of code in which a process accesses shared resources, such as shared variables or files. If multiple processes execute their critical sections concurrently without coordination, race conditions occur, leading to inconsistent shared states.
A solution to the critical section problem must satisfy three fundamental criteria:
- Mutual Exclusion: If process Pi is executing in its critical section, then no other processes can be executing in their critical sections.
- Progress: If no process is executing in its critical section and there exist some processes that wish to enter their critical section, then the selection of the next process cannot be postponed indefinitely.
- Bounded Waiting: A bound must exist on the number of times that other processes are allowed to enter their critical sections after a process has made a request to enter its critical section.

2. Synchronization Mechanisms:
- Semaphores: A synchronization tool introduced by Edsger Dijkstra. An integer variable accessed only through two standard atomic operations: wait() (also called P) and signal() (also called V).
  - Counting Semaphores: Integer value can range over an unrestricted domain, used to control access to a finite number of resource instances.
  - Binary Semaphores (Mutex): Value ranges only between 0 and 1, providing mutual exclusion.
- Monitors: High-level language constructs that encapsulate shared variables, procedure bodies, and condition variables, guaranteeing that only one process at a time can be active within the monitor.

3. Deadlocks:
A deadlock is a situation where a set of processes are blocked because each process is holding a resource and waiting for another resource acquired by some other process in the set.
Four Coffman conditions must hold simultaneously for a deadlock to arise:
1. Mutual Exclusion: At least one resource must be held in a non-shareable mode.
2. Hold and Wait: A process must be holding at least one resource and waiting to acquire additional resources held by other processes.
3. No Preemption: Resources cannot be forcibly preempted from a process; a resource can be released only voluntarily by the process holding it after completion.
4. Circular Wait: A closed chain of processes exists such that each process holds at least one resource needed by the next process in the chain.

Deadlock Handling Strategies:
- Deadlock Prevention: Negating at least one of the four Coffman conditions.
- Deadlock Avoidance: The OS uses resource-allocation state information (such as Dijkstra's Banker's Algorithm) to ensure the system never enters an unsafe state.
- Deadlock Detection and Recovery: Allowing deadlocks to occur, detecting them via resource-allocation graphs, and recovering through process termination or resource preemption.`,
  },
  {
    id: "cn",
    title: "Computer Networks: OSI Model & TCP/IP",
    category: "Computer Networks",
    text: `Computer Networks: Layered Architectures, OSI Reference Model & Transport Protocols

Network communication relies on hierarchical layered architectures to modularize complex protocol functions, allowing independent protocol evolution and standardized interoperability.

1. The OSI 7-Layer Reference Model:
Developed by ISO, the Open Systems Interconnection model structures network communication into seven distinct layers from bottom to top:
1. Physical Layer: Transmits raw unstructured bit streams over physical transmission media (cables, radio frequencies). Defines electrical signals, pin layouts, and bit timings.
2. Data Link Layer: Provides node-to-node transfer between directly connected devices. Packages bits into frames, handles hardware MAC addressing, error detection (CRC), and flow control.
3. Network Layer: Responsible for end-to-end packet delivery, logical addressing (IP addresses), routing protocols (OSPF, BGP), and packet fragmentation.
4. Transport Layer: Delivers end-to-end host-to-host process communication using port numbers. Provides segmentation, connection management, reliable data delivery, flow control, and congestion control.
5. Session Layer: Establishes, manages, synchronizes, and terminates communication sessions and dialogs between applications.
6. Presentation Layer: Handles data translation, character code conversions (ASCII/Unicode), data compression, and cryptographic encryption/decryption (e.g., TLS/SSL).
7. Application Layer: Provides application-level services directly to user software (e.g., HTTP, DNS, SMTP, FTP, SSH).

2. Transport Protocols: TCP vs UDP:
- Transmission Control Protocol (TCP): Connection-oriented, highly reliable transport protocol.
  - Features: Three-way handshake connection establishment (SYN, SYN-ACK, ACK), cumulative acknowledgments, sequence numbers for reordering out-of-order packets, sliding window flow control, and retransmission of lost segments.
  - Overhead: 20-byte minimum header size, higher latency due to handshakes and acknowledgments. Suitable for web browsing (HTTP/HTTPS), file transfer, and email.
- User Datagram Protocol (UDP): Connectionless, lightweight, unreliable best-effort transport protocol.
  - Features: No connection establishment, no acknowledgments, no flow control or retransmissions.
  - Overhead: Minimal 8-byte header, minimal latency. Ideal for real-time applications where timeliness outweighs occasional packet loss, such as DNS lookups, video streaming, VoIP, and online gaming.`,
  },
];
