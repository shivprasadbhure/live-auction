package com.iplauction;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
import java.util.*;
class UpcomingPrivacyTest {
 @Test void participantCannotReadUpcomingIdentity(){
  Engine e=new Engine();
  var room=e.create("secret123");
  String code=(String)room.get("code"),admin=(String)room.get("token");
  String first=null;
  for(String team:Engine.TEAMS.subList(0,2)){
   String t=(String)e.join(code,"secret123",team,team).get("token");
   e.approve(code,admin,team,true);e.ready(code,t);if(first==null)first=t;
  }
  var lobby=e.state(code,first);
  assertNull(lobby.get("player"));
  assertEquals(List.of(),lobby.get("upcoming"));
  assertFalse(((List<?>)e.state(code,admin).get("upcoming")).isEmpty());
  e.control(code,admin,"start");
  var participant=e.state(code,first);var host=e.state(code,admin);
  assertEquals("REVEAL",participant.get("status"));
  assertNotNull(participant.get("player"));
  assertEquals(List.of(),participant.get("upcoming"));
  assertEquals(1,((List<?>)host.get("upcoming")).size());
  assertEquals(host.get("bucketCounts"),participant.get("bucketCounts"));
 }
 @Test void shuffleKeepsSixBucketsAndAllPlayers(){
  var queue=Players.newQueue(new Random(17));
  assertEquals(80,queue.size());
  assertEquals(new HashSet<>(Players.ALL),new HashSet<>(queue));
  assertEquals(Players.ALL.stream().map(Players::bucket).toList(),queue.stream().map(Players::bucket).toList());
  assertNotEquals(Players.ALL,queue);
 }
}
